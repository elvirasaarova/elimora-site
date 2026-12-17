<?php
declare(strict_types=1);
if (!defined('ELIMORA_API')) { http_response_code(404); exit; }
function alert_setting(string $key): string {
    return (string)(query('SELECT value FROM em_settings WHERE name=?',['alert_'.$key])->fetchColumn() ?: (config()['telegram_'.$key]??''));
}
function telegram_alert(string $body): bool {
    $token=alert_setting('bot_token'); $chat=alert_setting('chat_id');
    if (!$token || !$chat || !function_exists('curl_init')) return false;
    $ch=curl_init('https://api.telegram.org/bot'.$token.'/sendMessage');
    curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>http_build_query(['chat_id'=>$chat,'text'=>$body."\nhttps://elimora.ru/account",'disable_web_page_preview'=>'true']),CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>3,CURLOPT_TIMEOUT=>5]);
    $raw=curl_exec($ch); $code=curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch);
    return $code===200 && (json_decode((string)$raw,true)['ok']??false)===true;
}
function deliver_alerts(string $priority=''): void {
    if ((int)query("SELECT GET_LOCK('elimora-alert-delivery',0)")->fetchColumn()!==1) return;
    try {
        $rows=query("SELECT * FROM em_alerts WHERE (telegram_state<>'sent' OR email_state<>'sent') AND attempts<20 AND last_attempt<? ORDER BY (event_key=?) DESC,id ASC LIMIT 2",[time()-60,$priority])->fetchAll();
        foreach($rows as $row){
            $tg=$row['telegram_state'];$em=$row['email_state'];
            if($tg!=='sent') $tg=telegram_alert($row['body'])?'sent':'failed';
            if($em!=='sent') {
                $to=config()['admin_email']??'';
                $em=filter_var($to,FILTER_VALIDATE_EMAIL) && @mail($to,'ELIMORA: notification #'.$row['id'],$row['body']."\nhttps://elimora.ru/account",'From: ELIMORA <no-reply@elimora.ru>')?'sent':'failed';
            }
            query('UPDATE em_alerts SET telegram_state=?,email_state=?,attempts=attempts+1,last_attempt=? WHERE id=?',[$tg,$em,time(),$row['id']]);
        }
    } finally {query("SELECT RELEASE_LOCK('elimora-alert-delivery')");}
}
function admin_alert(string $key,string $body): void {
    // No contacts, client text or bot credentials are sent to logs or external messages.
    try {query('INSERT IGNORE INTO em_alerts (event_key,body) VALUES (?,?)',[$key,$body]);deliver_alerts($key);}
    catch(Throwable $e){error_log('ELIMORA notification delivery requires attention');}
}
function manage_alerts(string $action,array $u): never {
    if($u['role']!=='admin') fail('Доступ запрещён.',403);
    if($action==='admin-summary') {
        deliver_alerts();
        reply(['clients'=>query("SELECT u.id,u.name,u.email,u.contact,u.comment,u.created_at,u.admin_seen,(SELECT COUNT(*) FROM em_orders o WHERE o.user_id=u.id) AS projects FROM em_users u WHERE u.role='client' ORDER BY u.created_at ASC,u.id ASC")->fetchAll(), 'alerts'=>['telegram_ready'=>alert_setting('bot_token')!==''&&alert_setting('chat_id')!=='','pending'=>(int)query("SELECT COUNT(*) FROM em_alerts WHERE telegram_state<>'sent' AND email_state<>'sent'")->fetchColumn()]]);
    }
    if($action==='alert-settings') reply(['configured'=>alert_setting('bot_token')!==''&&alert_setting('chat_id')!=='','chat_id'=>alert_setting('chat_id'),'max_url'=>(string)query("SELECT value FROM em_settings WHERE name='contact_max'")->fetchColumn()]);
    $d=post();
    if($action==='contact-save') {
        $max=field($d,'max_url',1000,false);
        if($max!=='' && (!filter_var($max,FILTER_VALIDATE_URL) || parse_url($max,PHP_URL_SCHEME)!=='https' || !in_array(strtolower((string)parse_url($max,PHP_URL_HOST)),['max.ru','www.max.ru'],true) || parse_url($max,PHP_URL_USER) || parse_url($max,PHP_URL_PASS))) fail('Укажите HTTPS-ссылку на ваш профиль MAX с доменом max.ru.');
        query("INSERT INTO em_settings (name,value) VALUES ('contact_max',?) ON DUPLICATE KEY UPDATE value=VALUES(value)",[$max]);reply(['ok'=>true]);
    }
    if($action==='client-seen') {
        $id=filter_var($d['id']??null,FILTER_VALIDATE_INT);
        if(!$id) fail('Выберите клиента.');
        query("UPDATE em_users SET admin_seen=1 WHERE id=? AND role='client'",[$id]);reply(['ok'=>true]);
    }
    if($action==='alert-save') {
        $token=field($d,'token',200,false);$chat=field($d,'chat',30);
        if($token!==''&&!preg_match('/^\d+:[A-Za-z0-9_-]{20,}$/D',$token)) fail('Проверьте токен бота.');
        if(!preg_match('/^-?\d+$/D',$chat)) fail('Chat ID должен быть числом.');
        if($token!=='') query("INSERT INTO em_settings (name,value) VALUES ('alert_bot_token',?) ON DUPLICATE KEY UPDATE value=VALUES(value)",[$token]);
        if(alert_setting('bot_token')==='') fail('Укажите токен бота.');
        query("INSERT INTO em_settings (name,value) VALUES ('alert_chat_id',?) ON DUPLICATE KEY UPDATE value=VALUES(value)",[$chat]);
        query("UPDATE em_alerts SET attempts=0,last_attempt=0 WHERE telegram_state<>'sent'");reply(['ok'=>true]);
    }
    if($action==='alert-test') {
        limit('alert-test',5,300,(string)$u['id']);
        if(!telegram_alert('Проверка уведомлений ELIMORA: подключение работает.')) fail('Telegram не подтвердил доставку. Проверьте токен, Chat ID и нажмите «Старт» в боте.');
        deliver_alerts();reply(['ok'=>true]);
    }
    fail('Неизвестное действие.',404);
}

<?php
declare(strict_types=1);
if(!defined('ELIMORA_API')){http_response_code(404);exit;}
function create_invite(array $u): never {
    if($u['role']!=='admin')fail('Доступ запрещён.',403);
    $d=post();$mail=email($d);$name=field($d,'name',120);$company=field($d,'company',200);$title=field($d,'title',200);$brief=field($d,'brief',24000);$kind=field($d,'kind',20);
    if(!in_array($kind,['maps','design','website','combined'],true))fail('Выберите тип проекта.');
    $leadId=filter_var($d['lead_id']??null,FILTER_VALIDATE_INT,['options'=>['min_range'=>1]])?:null;
    $token=bin2hex(random_bytes(32));db()->beginTransaction();
    try{
        $lead=$leadId?query('SELECT * FROM em_leads WHERE id=? FOR UPDATE',[$leadId])->fetch():null;
        if($leadId&&!$lead){db()->rollBack();fail('Обращение не найдено.',404);}
        if($lead&&!empty($lead['order_id'])){db()->rollBack();reply(['ok'=>true,'id'=>(int)$lead['order_id'],'existing'=>true]);}
        $client=query("SELECT * FROM em_users WHERE email=? FOR UPDATE",[$mail])->fetch();
        if($client&&$client['role']!=='client'){db()->rollBack();fail('Этот email принадлежит администратору.');}
        if(!$client){
            query('INSERT INTO em_users (name,email,password_hash,role,contact,comment,invite_pending) VALUES (?,?,?,?,?,?,1)',[$name,$mail,password_hash(bin2hex(random_bytes(32)),PASSWORD_DEFAULT),'client',$lead['contact']??'',$brief]);
            $uid=(int)db()->lastInsertId();
        }else $uid=(int)$client['id'];
        query('INSERT INTO em_orders (user_id,company,title,brief,proposal,kind) VALUES (?,?,?,?,?,?)',[$uid,$company,$title,$brief,json_encode(['source'=>'admin-invitation','lead_id'=>$leadId],JSON_THROW_ON_ERROR),$kind]);
        $id=(int)db()->lastInsertId();
        query('INSERT INTO em_invites (token_hash,user_id,order_id,expires) VALUES (?,?,?,?)',[hash('sha256',$token),$uid,$id,time()+7*86400]);
        if($lead)query("UPDATE em_leads SET status='agreed',order_id=? WHERE id=?",[$id,$leadId]);
        db()->commit();
    }catch(Throwable $e){if(db()->inTransaction())db()->rollBack();throw $e;}
    reply(['ok'=>true,'id'=>$id,'url'=>'https://elimora.ru/account#invite='.$token,'existing'=>false]);
}
function renew_invite(array $u): never {
    if($u['role']!=='admin')fail('Доступ запрещён.',403);
    $d=post();$id=filter_var($d['id']??null,FILTER_VALIDATE_INT,['options'=>['min_range'=>1]]);if(!$id)fail('Выберите проект.');
    $o=project($id,$u);$token=bin2hex(random_bytes(32));db()->beginTransaction();
    query('UPDATE em_invites SET expires=0 WHERE order_id=? AND used_at IS NULL',[$id]);
    query('INSERT INTO em_invites (token_hash,user_id,order_id,expires) VALUES (?,?,?,?)',[hash('sha256',$token),$o['user_id'],$id,time()+7*86400]);db()->commit();
    reply(['ok'=>true,'id'=>$id,'url'=>'https://elimora.ru/account#invite='.$token]);
}
function public_invite(string $action): never {
    $d=post();limit('invitation',20,900);$token=field($d,'token',64);
    if(!preg_match('/^[a-f0-9]{64}$/D',$token))fail('Некорректное приглашение.');
    $hash=hash('sha256',$token);
    if($action==='invite-info'){
        $r=query('SELECT i.*,u.invite_pending,o.title,o.company FROM em_invites i JOIN em_users u ON u.id=i.user_id JOIN em_orders o ON o.id=i.order_id WHERE token_hash=? AND expires>? AND used_at IS NULL',[$hash,time()])->fetch();
        if(!$r)fail('Приглашение истекло или уже использовано. Войдите в кабинет или напишите студии.',410);
        reply(['title'=>$r['title'],'company'=>$r['company'],'needs_password'=>(bool)$r['invite_pending']]);
    }
    if(($d['consent']??false)!==true)fail('Подтвердите согласие с политикой конфиденциальности.');
    db()->beginTransaction();
    $r=query('SELECT i.*,u.invite_pending FROM em_invites i JOIN em_users u ON u.id=i.user_id WHERE token_hash=? AND expires>? AND used_at IS NULL FOR UPDATE',[$hash,time()])->fetch();
    if(!$r){db()->rollBack();fail('Приглашение истекло или уже использовано.',410);}
    if($r['invite_pending']){
        // Validate before applying any changes; possession of the invitation is required.
        $pass=$d['password']??'';
        if(!is_string($pass)||preg_match_all('/./us',$pass)<8||strlen($pass)>72){db()->rollBack();fail('Пароль: минимум 8 символов, до 72 байт.');}
        query('UPDATE em_users SET password_hash=?,invite_pending=0 WHERE id=?',[password_hash($pass,PASSWORD_DEFAULT),$r['user_id']]);
    }else{
        if(empty($_SESSION['uid'])||(int)$_SESSION['uid']!==(int)$r['user_id']){db()->rollBack();fail('Войдите в свой существующий кабинет, затем откройте приглашение снова.',401);}
        $current=user();
    }
    query('UPDATE em_invites SET used_at=CURRENT_TIMESTAMP WHERE token_hash=?',[$hash]);db()->commit();
    $client=query('SELECT * FROM em_users WHERE id=?',[$r['user_id']])->fetch();login_user($client);
    admin_alert('invite-accepted:'.$r['order_id'],'Клиент принял приглашение в проект №'.$r['order_id'].'.');
    reply(['ok'=>true,'id'=>(int)$r['order_id'],'user'=>public_user($client),'csrf'=>$_SESSION['csrf']]);
}

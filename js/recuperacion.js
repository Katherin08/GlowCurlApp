'use strict';
document.addEventListener('DOMContentLoaded',()=>{
    const request=document.getElementById('formRecuperar');
    const reset=document.getElementById('formRestablecer');
    const status=document.getElementById('estadoRecuperacion');
    if(!request&&!reset)return;
    // El token viaja en el fragmento; eliminarlo de la barra antes de cualquier interacción.
    let token=new URLSearchParams(location.hash.slice(1)).get('token')||'';
    if(reset && location.hash) history.replaceState(null,'',location.pathname);
    if(reset && !/^[a-f0-9]{64}$/.test(token)) {
        status.textContent='Este enlace no es válido. Solicita uno nuevo.';
        reset.hidden=true;return;
    }
    async function enviar(form,endpoint,body) {
        const button=form.querySelector('button[type=submit]');
        if(button.disabled)return;
        button.disabled=true;
        status.textContent='Procesando…';
        try {
            const r=await fetch('/api/'+endpoint,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-Glow-Request':'1'},body:JSON.stringify(body)});
            const result=await r.json();
            if(!r.ok)throw Error(result.mensaje||'No se pudo completar la solicitud.');
            status.textContent=result.mensaje;
            form.reset();
            if(reset){token='';form.hidden=true;}
        }catch(e){status.textContent=e.message||'Comprueba la conexión e inténtalo nuevamente.';}
        finally{button.disabled=false;}
    }
    if(request)request.addEventListener('submit',e=>{
        e.preventDefault();enviar(request,'recuperar-password',{correo:request.elements.correo.value.trim()});
    });
    if(reset)reset.addEventListener('submit',e=>{
        e.preventDefault();
        const password=reset.elements.password.value, confirmar=reset.elements.confirmar.value;
        if(password!==confirmar){status.textContent='Las contraseñas no coinciden.';return;}
        enviar(reset,'restablecer-password',{token,password,confirmar});
    });
});

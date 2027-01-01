import sys
B='/private/tmp/claude-501/s/270079273065/scratchpad/hoy/'
CSS='''@font-face{font-family:NM;font-weight:400;src:url(f/NeueMontreal-Regular.otf)}@font-face{font-family:NM;font-weight:600;src:url(f/NeueMontreal-Semibold.otf)}
*{box-sizing:border-box;margin:0}body{font-family:NM;font-synthesis:none;-webkit-font-smoothing:antialiased;background:#EFEFEB;color:#111214;width:2520px}
main{padding:96px 96px 88px}h1{font-size:52px;line-height:62px;font-weight:400;letter-spacing:-.01em;margin-bottom:64px}h1 span{color:#6F6F6A}
.f{display:grid;grid-template-columns:repeat(5,413px);justify-content:space-between}.t{width:413px;padding:10px;border-radius:65px;background:#000;box-shadow:0 0 0 1px #3a3a3c,0 24px 60px rgba(17,18,20,.16)}.t img{display:block;width:393px;height:852px;border-radius:55px}
p{font-size:19px;line-height:26px;color:#6F6F6A;padding:26px 10px 0}p b{font-weight:600;color:#111214;display:block}'''
def pag(n,t,g,fs):
    open(B+n,'w').write('<!doctype html><meta charset="utf-8"><style>'+CSS+'</style><main><h1>'+t+' <span>'+g+'</span></h1><div class="f">'+''.join(f'<div><div class="t"><img src="{i}"></div><p><b>{a}</b>{b}</p></div>' for i,a,b in fs)+'</div></main>')
pag('t6.html','El primer día.','La cámara reconoce cada platillo con luz. Tu punto se enciende.',[
 ('q-2.6.png','1. Hoy, sin menú','Lo único que falta.'),('q-7.9.png','2. Leyendo','La luz pasa por cada platillo.'),('q-8.75.png','','Abajo, la letra se acomoda.'),('q-17.png','3. Ya estás en el mapa','Una acción y el tache.'),('q-19.6.png','4. Hoy','Con tu negocio en el mapa.')])
pag('t7.html','Mi Patio y Menús.','Recién dado de alta, y después.',[
 ('p3/vacio.png','Mi Patio, vacío','Tus datos ya están; falta el menú.'),('p3/menus0.png','Menús, vacío','Antes de la primera foto.'),('p4/menus.png','Menús, el primer día','Tu primer menú.'),('p6/menusdiario.png','Menús, si cambia diario','Uno por día, juntos por semana.'),('p5/menusfijo.png','Menús, con uno fijo','El alfiler dice que se queda.')])
pag('t8.html','Otros días.','Salen al abrir la app. Si no te apetece, el tache.',[
 ('ql-21.9.png','Cambia diario','Cada mañana. «Fijar menú» lo deja puesto.'),('qf-23.png','Al fijarlo','Una vez.'),('qv-23.png','Te empiezan a ver','Una vez, al abrir la app.'),('p2/panel-limpio.png','Hoy, el panel','Con ícono nuevo para el menú.')])

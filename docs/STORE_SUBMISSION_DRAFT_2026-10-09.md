# Fichas de lanzamiento — borrador para revisión

No enviado a tiendas. Backend ensayado/promovido; enviar después de QA móvil y builds firmadas. Estado vigente: [checklist](PENDING_LAUNCH_2026-10-12.md).

## Copy propuesto

**Nombre:** Patio

**Subtítulo (App Store) y descripción breve (Google Play):** Dónde comer hoy, cerca de ti.
(Parco, 25 dic 2026; Jev: la eligió el 46 % de los comensales y fue la más clara. Los demás giros van en las
palabras clave: 100 caracteres, separadas por comas y sin espacios.)

**Descripción:**

¿Qué hay hoy? Saaaaaaabes.

En Patio puedes explorar lugares cercanos, consultar sus menús y guardar los
que quieras volver a visitar. Organiza tus lugares en listas y encuentra opciones
para comer con información de ubicación, horarios y precios cuando el negocio
la comparte.

Si tienes un negocio, prepara y publica tu menú del día desde tu celular.
Captúralo directamente o utiliza una foto para ayudarte a transcribirlo, revisa
el resultado y compártelo.

La disponibilidad de menús y la información de cada lugar dependen de lo que
publique el negocio. Algunas funciones requieren una cuenta.

**Soporte:** quehayhoy.patio@gmail.com

URLs de privacidad, soporte web y solicitud de eliminación: pendientes de
publicación y verificación HTTPS. No insertar dominios ficticios en las fichas.

## Capturas que hay que producir desde la build candidata

1. Explorar: mapa y resultados con contenido de prueba representativo.
2. Ficha pública: menú, horario y precios reales de la cuenta de prueba.
3. Guardados: listas y organización de lugares.
4. Perfil Foodie: configuración y acceso a soporte.
5. Menús Fondero: menú publicado y organización.
6. Captura de menú: revisión del texto extraído antes de publicar.

Usar únicamente pantallas verificadas en ambas plataformas; ocultar datos
personales y no fabricar negocios, calificaciones o funciones para las capturas.
Las dimensiones y formatos finales deben seguir lo solicitado por cada consola.

## Acceso de revisión y operación

- Preparar cuentas de prueba Foodie y Fondero con acceso al backend candidato.
- Comprobar autenticación y enlaces de retorno desde instalación limpia.
- Entregar credenciales al revisor mediante la consola de la tienda, fuera de Git.
- Completar clasificación de contenido y declaraciones de datos desde el
  comportamiento comprobado de Auth, Storage, IA, ubicación y notificaciones.
- Confirmar responsable, terceros y retención antes de finalizar privacidad.
- Publicar una vía de solicitud de eliminación y comprobar la eliminación
  completa. `delete-account` está ACTIVE y se ensayó en staging; falta la vía web pública y su recorrido final.
- Asignar una persona que atienda soporte y reportes antes de lanzamiento público.

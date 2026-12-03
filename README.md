# TrackingPythonToNet

Herramienta **independiente de PetData** para controlar la migración Python → .NET.

No forma parte de `Backend/`, `Backend .net/` ni `Frontend/`.

## Uso

Abrir `index.html` directamente o publicar esta carpeta mediante GitHub Pages.

La pantalla permite:

- ver avance total, por grupo y por subgrupo;
- marcar cada endpoint con checkbox **Terminado**;
- filtrar por grupo, estado o texto;
- guardar automáticamente los checks en `localStorage` del navegador;
- exportar el estado a JSON;
- importar un estado JSON;
- reiniciar los checks sin modificar el inventario base.

## Persistencia

GitHub Pages es estático. Por seguridad, la página **no escribe commits ni usa tokens de GitHub**.

Los checks se guardan localmente en el navegador. Para respaldar el avance usa **Exportar estado** y conserva/commitea ese JSON cuando corresponda.

## Estructura

```text
TrackingPythonToNet/
├── index.html
├── styles.css
├── tracking-data.js
├── app.js
└── README.md
```

## Modelo de porcentaje

```text
TOTAL = promedio de grupos
  └── GRUPO = promedio de subgrupos
       └── SUBGRUPO = endpoints terminados / endpoints del subgrupo
```

Cada grupo pesa lo mismo dentro del total y cada subgrupo pesa lo mismo dentro de su grupo.

## Revisión del 3 de diciembre de 2026

Se comparó la rama `codex/backend-dotnet-0.0.1` en el commit `15c1db522825c244ecad68a36ceefd4ee3174f6d` con el corte anterior `33a988def886f0c03428d8084e924ed8475d4472`. En el backend se observaron 168 archivos cambiados, incluyendo Órdenes, Reportes, EngineRules, HOST, Tracking, Etiquetado, pruebas y perfiles. El tracker se actualizó de manera conservadora sobre los identificadores existentes; el catálogo conserva su línea base histórica de 504 contratos, sin confundir declaraciones con QA.

Los nuevos checks publicados se aplican por defecto a navegadores nuevos. En navegadores con datos guardados, se mantienen las decisiones previas de cada checkbox. Para ver un estado limpio actualizado, usar un perfil nuevo o exportar el estado anterior antes de reiniciarlo voluntariamente. La página no se conecta automáticamente a GitHub ni ejecuta QA.

**Importante:** este repositorio es solo seguimiento independiente. No se modificó el frontend PetData mediante esta actualización. El commit fuente de diciembre sí contiene cambios en FrontendThemeUpgrade realizados en PetData antes de esta revisión; no deben atribuirse a este tracker.

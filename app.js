(() => {
  const DATA = window.TRACKING_DATA;
  const KEY = "TrackingPythonToNet:v2";
  const PASSWORD_SHA256 = "38e578a8810fd7bd4b8c3dd9aba2d3bcd5873d667546a4d119e377be552a3f7b";
  const $ = id => document.getElementById(id);

  let editing = false;
  let dirty = false;
  let openGroup = null;

  // Notas por modulo, independientes de los checks y disponibles en modo lectura.
  const GROUP_NOTES = {
    "Dashboard": {
      title: "Dashboard · cierre",
      paragraphs: [
        "100 % — CERRADO (6/6 GET) por decisión del responsable del proyecto.",
        "Corrección anterior: eliminación de ruta duplicada en GET /api/dashboard.",
        "Incidencia confirmada en PostgreSQL: CASA MATRIZ tenía 1 urgencia contabilizada erróneamente por un tubo RECH y prestación RJ; cálculo corregido: 0. Commit 32e9443 incluye migración 20261203_dashboard_excluir_rechazos_pendientes.sql. Aplicación de la vista en datalab y comprobación visual aún no confirmadas.",
        "No equivale a una certificación independiente de pruebas integradas."
      ]
    },
    "System Config": {
      title: "System Config · cobertura y QA",
      paragraphs: [
        "9/9 endpoints registrados en .NET (100% de cobertura de código). Se conserva el QA básico informado de 2/9.",
        "Comprobados: GET /api/sistema/current (lectura) y PUT /api/sistema/{config_id} (edición y guardado). La pantalla confirma el guardado y el backend devuelve HTTP 200.",
        "Los otros siete contratos están implementados; falta validarlos funcionalmente. Los nueve se comparten con Configuración general, sin duplicar rutas.",
        "QA pendiente: permisos root, resolución global/por centro, protección de numeración cuando existen folios emitidos y retención. 100% de implementación no equivale a QA aprobado."
      ]
    },
    "Pacientes y ficha clínica": {
      title: "Pacientes y ficha clínica · migración .NET",
      paragraphs: [
        "46/46 contratos registrados: pacientes 6, tutores 6, vacunas 6, ficha de orden 11 y ficha de paciente 17.",
        "La ficha clínica usa el centro del JWT, el correlativo PostgreSQL y transacciones para crear, editar y cambiar estado.",
        "Cobertura de implementación; falta completar QA en Visual Studio y PostgreSQL para certificar paridad funcional."
      ]
    },
    "Laboratorio": {
      title: "Laboratorio · implementación y QA",
      paragraphs: [
        "Implementación .NET 10: 20/20 rutas activas de Flask implementadas y compiladas. Los checks de Laboratorio reflejan implementación. Una selección guardada manualmente conserva su valor.",
        "QA: 20/20 rutas verificadas por HTTP en memoria (registro, acceso anónimo y token vencido). Los contratos de versión y las dos rutas retiradas de tubos pasaron el QA HTTP completo. Quedan 17 rutas con QA de datos sintéticos pendiente.",
        "PostgreSQL de PetData: se comprobó el esquema de 34 tablas y se validaron 36 planes SQL en modo de solo lectura. Falta ejecutar con datos sintéticos la suite de permisos por centro, revocación, transacciones, concurrencia, reglas e informes.",
        "Las dos rutas antiguas de tubos mantienen HTTP 410 y la referencia a Tracking. La bandeja .NET se limita a consultar. Una validación masiva con IDs inválidos o prestaciones no disponibles se rechaza íntegra (sin validar parcialmente). La suite incorporó una regresión de este escenario.",
        "Laboratorio: 100 % de implementación (20/20), cierre de esta etapa por decisión del responsable. Commit 84e90b5b94bf780675067c9b2de1ebd5186fe682: búsqueda y vista Todas permiten consultar órdenes sin recepción, manteniendo bloqueos clínicos. QA integral de Laboratorio con PostgreSQL sigue pendiente; los errores SQL de retención/listado de Buffer Connect se corrigieron y se prueban en el bloque Conexiones. El porcentaje no certifica producción. Correcciones posteriores: 00e0f23 homologó filtros de bandeja con Dashboard y 32e9443 excluyó tubos RECH, DESC y CANC de urgencias y recepción pendiente. La visibilidad no habilita escrituras clínicas. QA de regresión pendiente."
      ]
    },
    "Informes y reportes": {
      title: "Informes · endpoints de visualización",
      paragraphs: [
        "3/24 contratos Python con handlers .NET registrados: GET /api/informe, GET /api/informes/{orden_uid}/datos y GET /api/informes/{orden_uid}/datos/verificar.",
        "El formato activo se resuelve por centro. Los datos clínicos se construyen desde PostgreSQL con resultados, validaciones, grupos, paciente, tutor y centro.",
        "Existe también un alias /verificar usado por Angular que no suma un contrato Python. No equivale al motor de PDF completo ni a un QA certificado."
      ]
    },
    "Agenda": {
      title: "Agenda · estado de migración",
      paragraphs: [
        "50 de 50 métodos HTTP tienen implementación registrada en .NET (100% de cobertura de código).",
        "POST/PATCH de recibir y POST de confirmar ingreso implementados en el commit a0bd299.",
        "Los checks reflejan cobertura de implementación, no certificación de pruebas, paridad funcional ni cierre del módulo.",
        "Las preferencias guardadas en este navegador tienen prioridad sobre la cobertura publicada."
      ]
    }
  };
  // Auditoría de fuentes: PetData commit 15c1db5 (2026-12-03), corte anterior 33a988d.
  const NOTAS_REVISION_20261203 = {
  "Órdenes y rechazos": {
    "title": "Nueva implementación transaccional de Órdenes y rechazos",
    "paragraphs": [
      "Se registraron CRUD y transiciones de órdenes, folios, pruebas, publicación, bandejas, histórico y rechazos. El PATCH de estado físico de tubo devuelve HTTP 410 deliberadamente, igual que Flask; la operación pertenece a Tracking.",
      "Commit PetData 29693b7: nueve rutas administrativas incorporadas. 45/48 contratos con implementación declarada, tres parcialmente implementados (POST/PUT genéricos y reactivación, pendientes de paridad). El 410 de estado de tubo es contrato retirado deliberadamente, no un faltante. Los dos GET de motivos y el listado con barra final son equivalencias de ruta.",
      "Commit 306817a: creación, edición y reactivación incorporan comprobación de grupos de laboratorio y grupos de catálogo mediante el snapshot de prestaciones. Investigación de secciones RESUELTA: las tres consultas en datalab confirman dos rechazos activos de tubo y cero registros con seccion_id; no existe modelo clínico de secciones identificado. Commit bc85335 conserva el campo histórico y define HTTP 422 SECCION_NO_SOPORTADA para escrituras de sección. Commit ba0c5fd: 48/48 contratos con implementación o respuesta de compatibilidad definida, 100% de cobertura de código del alcance operativo. Los tres contratos administrativos verifican el alcance clínico y recalculan el resumen en la transacción. Se mantiene QA pendiente y diferencias deliberadas respecto de Flask; no implica certificación funcional. QA de compilación, permisos, transacciones y PostgreSQL pendiente; no declarar cierre clínico. No se modificó el frontend de PetData."
    ]
  },
  "Tracking / Trazabilidad": {
    "title": "Tracking y rechazo de muestras",
    "paragraphs": [
      "Se incorporaron consultas de tracking, escaneo, eventos, puntos de control y gestión de rechazos; las operaciones específicas se documentan por endpoint.",
      "Commit 14cdcb1: POST /api/tracking/scan/rapido acepta folio exacto en ORDEN_COMPLETA, conserva escaneo individual, bloqueo transaccional y auditoría. GET /api/tracking/tubos permite búsqueda por folio.",
      "Commit c6d29af: 19/19 contratos registrados; PUT y PATCH de puntos de control explícitos y actualización parcial de configuración corregida. QA de recepción, puntos y rechazos pendiente. No se declara cierre funcional. Las causas SQL del 503 de retención/listado de Buffer Connect se corrigieron en el bloque Conexiones y cuentan con prueba en PostgreSQL aislado; no se ha verificado un despliegue operativo."
    ]
  },
  "Conexiones / Integraciones": {
    "title": "Conexiones · 82 contratos y QA de integración",
    "paragraphs": [
      "82/82 contratos HTTP registrados una sola vez, 13 subgrupos: 100% del inventario de implementación .NET. Commit PetData 8a1dc34a7b649ee4f17ee94e7041c7e8dd3f0671. Los checks publicados se actualizan una vez en este navegador; las ediciones posteriores se conservan.",
      "Drivers: registro de nodos, artefactos verificados, claim/lease, heartbeat, comandos, eventos y resultados. Ingesta con RAW durable, idempotencia, homologaciones, políticas clínicas, reglas y rollback. HOST conecta TCP/MLLP con el motor clínico .NET; las correcciones de resultados validados vuelven a validación.",
      "QA: 82 rutas, 164 rechazos de acceso sin credenciales o con token vencido y 145 comprobaciones de protocolo. Suite completa: 407 comprobaciones, 136 solicitudes HTTP funcionales y 82/82 contratos con respuesta exitosa contra PostgreSQL; incluye 31 comprobaciones de HOST clínico y 49 de transporte, leases y retención. Compilación Release: 0 advertencias y 0 errores. Se corrigieron errores SQL de retención y listado de Buffer Connect, reproceso real y reenvío manual con historial intacto.",
      "Runtime disponible: HL7 por TCP/MLLP, ASTM por TCP y archivos. FHIR cubre sobre JSON y archivo, sin servidor REST FHIR completo. SERIAL, SFTP y TLS de sockets requieren implementación adicional; consultas y particularidades de cada fabricante requieren homologación. Las pruebas sintéticas no certifican un equipo físico. Ver Backend .net/docs/CONEXIONES_INTEGRACIONES_QA.md y CONEXIONES_RUNTIME_QA.md."
    ]
  },
  "Etiquetado / Impresión": {
    "title": "Etiquetado y dispositivos",
    "paragraphs": [
      "31/31 contratos HTTP registrados, 8 subgrupos. Commit b21c916: GET/PUT de configuración automática explícitos, corrección de enteros JSON (DPI, puerto, copias), prueba de impresora con HTTP 202 y trabajo persistido; el worker actualiza el resultado de la última prueba sin sobrescribir una posterior.",
      "Dependencias: sesión y centro, OrdenesEtiquetas, Agenda, Tracking, catálogos de conexión y TrabajadorImpresion. Prueba de 31 métodos/rutas, autenticación y entradas incorporada en CI. QA de PostgreSQL y hardware pendiente; TCP_RAW y WINDOWS_SPOOL_RAW/ZPL son los transportes operativos. Worker deshabilitado por defecto para evitar doble impresión durante la migración. No se certifica entrega física. Ver Backend .net/docs/ETIQUETADO_IMPRESION_QA.md."
    ]
  },
  "Configuración laboratorio": {
    "title": "Catálogos, pruebas y motor de reglas",
    "paragraphs": [
      "114/114 contratos declarados en los 14 subgrupos. Médicos, muestras y grupos reutilizan CatalogosBasicosNativos; imágenes/tubos, perfiles/componentes y catálogo/jerarquía comparten registradores. Demográficos se registra en AtenciónPacientes y diccionario en ConfiguraciónSistema.",
      "Engine Rules aporta 16 rutas en Petdata.EngineRules a través del gateway local de la API (puerto predeterminado 15010, clave interna). Motivos de rechazo comparte dependencia con Órdenes. No se detectan contratos idénticos adicionales fuera de los tres grupos, salvo los nueve de Sistema repetidos dentro de estos. QA de catálogos, Excel, jerarquía, demográficos, permisos y reglas pendiente. Mapa: Backend .net/docs/CONFIGURACION_GENERAL_LABORATORIO_QA.md; commit 6104ad0. Prueba de 165 contratos únicos en b757e2d."
    ]
  },
  "Configuración general": {
    "title": "Usuarios, perfiles y administración",
    "paragraphs": [
      "51/51 contratos de código: 6 de Mi perfil incorporados en 6104ad0, además de Usuarios (10), Perfiles/permisos (9), Centros (6), Sistema (9) y Ajustes generales (11). Mi perfil usa identidad de sesión y firmas versionadas AUTOGESTION; conserva administración ADMIN.",
      "Dependencias: AutorizacionNativa, VerificadorWerkzeug, ClavesUsuarios, FirmasUsuarios y SistemaConfigNativo. Cambio de clave revoca las otras sesiones, conserva la actual; no acepta fallback inseguro de Flask. QA de permisos, UI y aislamiento pendiente. No se modificó Angular."
    ]
  },
  "Informes y reportes": {
    "title": "Informes, editor y reportes",
    "paragraphs": [
      "El editor de formatos, datos clínicos, render efímero EngineInforme, cola y 10 endpoints de estadísticas/reportes están implementados en .NET.",
      "Pendiente QA de edición completa, PDF/Chromium, firmas, exportación Excel, worker y paridad con Python."
    ]
  },
  "Agenda": {
    "title": "Agenda: revisión tras reorganización",
    "paragraphs": [
      "Commit a0bd2995883e5cc69a80c8b590e1167491b5ffc1: recepción y confirmación generan una orden de origen AGENDA dentro de una transacción, con folio, ficha, demográficos, prestaciones, tubos, etiquetas y Tracking. Se reutiliza la orden ante reintentos.",
      "QA pendiente: compilación, PostgreSQL aislado, concurrencia, rollback, permisos y flujo Agenda → Laboratorio → Tracking. El 100% corresponde a implementación registrada, no a certificación clínica. Frontend y BD real intactos."
    ]
  },
  "System Config": {
    "title": "Configuración de sistema",
    "paragraphs": [
      "9/9 contratos de implementación; conserva la validación previa documentada de 2/9 con QA básico. SistemaConfigNativo es la única implementación de los nueve contratos compartidos.",
      "Faltan pruebas de paridad de los otros siete y control de privilegios. Commit b757e2d incorpora comprobación de inventario HTTP; ejecución CI pendiente."
    ]
  },
  "Laboratorio": {
    title: "Laboratorio · implementación y QA",
    paragraphs: [
      "Implementación .NET 10: 20/20 rutas activas de Flask implementadas y compiladas. Los checks de Laboratorio reflejan implementación. Una selección guardada manualmente conserva su valor.",
      "QA: 20/20 rutas verificadas por HTTP en memoria (registro, acceso anónimo y token vencido). Los contratos de versión y las dos rutas retiradas de tubos pasaron el QA HTTP completo. Quedan 17 rutas con QA de datos sintéticos pendiente.",
      "PostgreSQL de PetData: se comprobó el esquema de 34 tablas y se validaron 36 planes SQL en modo de solo lectura. Falta ejecutar con datos sintéticos la suite de permisos por centro, revocación, transacciones, concurrencia, reglas e informes.",
      "Las dos rutas antiguas de tubos mantienen HTTP 410 y la referencia a Tracking. La bandeja .NET se limita a consultar. Una validación masiva con IDs inválidos o prestaciones no disponibles se rechaza íntegra (sin validar parcialmente). La suite incorporó una regresión de este escenario.",
      "Laboratorio: 100 % de implementación (20/20), cierre de esta etapa por decisión del responsable. Commit 84e90b5b94bf780675067c9b2de1ebd5186fe682: búsqueda y vista Todas permiten consultar órdenes sin recepción, manteniendo bloqueos clínicos. QA integral de Laboratorio con PostgreSQL sigue pendiente; los errores SQL de retención/listado de Buffer Connect se corrigieron y se prueban en el bloque Conexiones. El porcentaje no certifica producción. Correcciones posteriores: 00e0f23 homologó filtros de bandeja con Dashboard y 32e9443 excluyó tubos RECH, DESC y CANC de urgencias y recepción pendiente. La visibilidad no habilita escrituras clínicas. QA de regresión pendiente."
    ]
  },
  "Pacientes y ficha clínica": {
    "title": "Pacientes y ficha clínica",
    "paragraphs": [
      "Commit c6d29af: 46/46 contratos registrados, incluyendo tutores, vacunas y ficha de orden; autorización reforzada.",
      "Cobertura de código, falta certificación de flujo paciente → ficha → orden."
    ]
  },
  "Dashboard": {
    "title": "Dashboard cerrado por decisión del responsable",
    "paragraphs": [
      "El seguimiento conserva 6/6 GET marcados. La reorganización no justifica cambiar su cierre declarado.",
      "No representa auditoría independiente de producción."
    ]
  },
  "Autenticación": {
    "title": "Autenticación",
    "paragraphs": [
      "Login, refresh y logout siguen implementados en ASP.NET Core con comprobación de sesión contra PostgreSQL.",
      "Mantener QA de expiraciones y revocación en cambios de permisos."
    ]
  }
};
  Object.assign(GROUP_NOTES, NOTAS_REVISION_20261203);

  let previousNoteFocus = null;

  function openNote(groupName) {
    const note = GROUP_NOTES[groupName];
    if (!note) return;
    const modal = $("groupNoteDialog");
    $("groupNoteTitle").textContent = note.title;
    const content = $("groupNoteBody");
    content.replaceChildren();
    note.paragraphs.forEach(paragraph => {
      const p = document.createElement("p");
      p.textContent = paragraph;
      content.appendChild(p);
    });
    previousNoteFocus = document.activeElement;
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
    $("groupNoteClose").focus();
  }

  function noteButton(groupName) {
    if (!GROUP_NOTES[groupName]) return null;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "note-link";
    button.textContent = "Ver nota";
    button.setAttribute("aria-label", "Ver nota de " + groupName);
    button.addEventListener("click", event => {
      event.stopPropagation();
      openNote(groupName);
    });
    return button;
  }

  // Cobertura publicada: 50 rutas de Agenda tienen handlers registrados en .NET.
  // Recepcion ep-55, ep-56 y ep-58 incorporada en a0bd299.
  // CHECK = implementacion declarada; NO certifica paridad funcional ni QA.
  const AGENDA_RECEPCION_PENDIENTE = new Set();
  const AGENDA_PUBLICACION_VERSION = 3;
  const DASHBOARD_PUBLICACION_VERSION = 2;
  // System Config: solo las dos rutas ejercitadas por el QA del usuario.
  const SISTEMA_QA_BASICO_IDS = ["ep-498", "ep-500"];
  const SISTEMA_PUBLICACION_VERSION = 1;
  // Cobertura de migracion por modulo; publicada una vez para no revertir
  // los cambios manuales que guarde posteriormente el responsable.
  const COBERTURA_MODULOS_V1 = [
    ...Array.from({length:6},(_,i)=>"ep-"+(60+i)), // pacientes
    ...Array.from({length:17},(_,i)=>"ep-"+(89+i)), // ficha clinica paciente
    "ep-156", "ep-158", // bandeja y orden completa de laboratorio
    "ep-194", "ep-201", "ep-202" // formatos y datos de informes
  ];
  const COBERTURA_MODULOS_VERSION = 1;
  function migrarCoberturaModulos(estado) {
    if((estado.coberturaModulosVersion||0)>=COBERTURA_MODULOS_VERSION)return estado;
    COBERTURA_MODULOS_V1.forEach(id=>{estado.done[id]=true;});
    estado.coberturaModulosVersion=COBERTURA_MODULOS_VERSION;
    try{localStorage.setItem(KEY,JSON.stringify(estado));}catch{}
    return estado;
  }

  // Se ejecuta una sola vez en navegadores con estados antiguos. No se
  // sobrescriben decisiones manuales posteriores a esta publicacion.
  function migrarSistemaPublicado(estado) {
    if ((estado.sistemaPublicacionVersion || 0) >= SISTEMA_PUBLICACION_VERSION) return estado;
    SISTEMA_QA_BASICO_IDS.forEach(id => { estado.done[id] = true; });
    estado.sistemaPublicacionVersion = SISTEMA_PUBLICACION_VERSION;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  // Dashboard cerrado a 6/6 por solicitud del responsable del proyecto.
  // Nueva version del estado publicado para aplicar el cierre incluso si hay checks antiguos.
  function migrarDashboardPublicado(estado) {
    if ((estado.dashboardPublicacionVersion || 0) >= DASHBOARD_PUBLICACION_VERSION) return estado;
    const grupo = DATA.groups.find(g => g.name === "Dashboard");
    if (grupo) grupo.subgroups.forEach(sub => sub.endpoints.forEach(ep => {
      estado.done[ep.id] = true;
    }));
    estado.dashboardPublicacionVersion = DASHBOARD_PUBLICACION_VERSION;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }


  // Aplicar UNA sola vez el avance publicado de Agenda en navegadores que ya
  // guardaron estados antiguos. Cambios posteriores del usuario se respetan.
  function migrarAgendaPublicada(estado) {
    if ((estado.agendaPublicacionVersion || 0) >= AGENDA_PUBLICACION_VERSION) return estado;
    const agenda = DATA.groups.find(g => g.name === "Agenda");
    if (!agenda) return estado;
    agenda.subgroups.forEach(sub => sub.endpoints.forEach(ep => {
      estado.done[ep.id] = !AGENDA_RECEPCION_PENDIENTE.has(ep.id);
    }));
    estado.agendaPublicacionVersion = AGENDA_PUBLICACION_VERSION;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  // Cobertura conservadora de rutas .NET registradas, corte de GitHub 2026-12-03.
  // DONE significa que hay implementación localizable: NO es QA ni paridad certificada.
  // Se conserva el inventario histórico de 504 contratos sin inventar nuevos porcentajes.
  const COBERTURA_DICIEMBRE_20261203 = ["ep-106","ep-108","ep-109","ep-110","ep-111","ep-112","ep-113","ep-114","ep-115","ep-116","ep-117","ep-118","ep-119","ep-120","ep-121","ep-122","ep-123","ep-124","ep-125","ep-126","ep-127","ep-128","ep-129","ep-130","ep-131","ep-132","ep-141","ep-144","ep-145","ep-146","ep-147","ep-148","ep-149","ep-150","ep-152","ep-153","ep-174","ep-175","ep-176","ep-177","ep-178","ep-179","ep-180","ep-181","ep-182","ep-185","ep-186","ep-187","ep-188","ep-189","ep-190","ep-191","ep-192","ep-193","ep-194","ep-195","ep-196","ep-197","ep-198","ep-199","ep-200","ep-201","ep-202","ep-203","ep-204","ep-205","ep-206","ep-207","ep-208","ep-209","ep-210","ep-211","ep-212","ep-213","ep-214","ep-215","ep-216","ep-223","ep-224","ep-225","ep-226","ep-227","ep-228","ep-229","ep-230","ep-231","ep-232","ep-233","ep-234","ep-235","ep-236","ep-237","ep-238","ep-239","ep-240","ep-241","ep-242","ep-243","ep-244","ep-245","ep-246","ep-247","ep-248","ep-249","ep-250","ep-251","ep-252","ep-253","ep-254","ep-255","ep-256","ep-257","ep-258","ep-259","ep-260","ep-261","ep-262","ep-263","ep-264","ep-265","ep-266","ep-267","ep-268","ep-269","ep-270","ep-271","ep-272","ep-273","ep-274","ep-275","ep-276","ep-277","ep-278","ep-279","ep-280","ep-281","ep-282","ep-283","ep-284","ep-285","ep-286","ep-287","ep-288","ep-289","ep-290","ep-291","ep-292","ep-293","ep-294","ep-295","ep-296","ep-297","ep-307","ep-308","ep-309","ep-310","ep-311","ep-312","ep-313","ep-314","ep-315","ep-323","ep-324","ep-325","ep-326","ep-327","ep-328","ep-329","ep-330","ep-331","ep-332","ep-333","ep-334","ep-335","ep-336","ep-337","ep-338","ep-339","ep-340","ep-341","ep-342","ep-343","ep-344","ep-345","ep-346","ep-347","ep-348","ep-364","ep-365","ep-366","ep-367","ep-368","ep-369","ep-370","ep-371","ep-372","ep-373","ep-374","ep-375","ep-376","ep-377","ep-378","ep-379","ep-380","ep-381","ep-384","ep-385","ep-399","ep-400","ep-401","ep-402","ep-403","ep-404","ep-422","ep-443","ep-449","ep-450","ep-459","ep-460","ep-461","ep-462","ep-463","ep-464","ep-465","ep-466","ep-467","ep-468","ep-469","ep-470","ep-471","ep-472","ep-474","ep-475","ep-476","ep-477","ep-478","ep-479","ep-480","ep-481","ep-482","ep-483","ep-484","ep-485","ep-486","ep-487","ep-488","ep-489","ep-490","ep-491","ep-492","ep-493","ep-494"];
  const COBERTURA_DICIEMBRE_VERSION = 1;
  function migrarAvanceDiciembre(estado) {
    if ((estado.coberturaDiciembreVersion || 0) >= COBERTURA_DICIEMBRE_VERSION) return estado;
    // Nunca pisar un check que ya haya establecido el usuario.
    COBERTURA_DICIEMBRE_20261203.forEach(id => {
      if (!Object.prototype.hasOwnProperty.call(estado.done,id)) estado.done[id] = true;
    });
    estado.coberturaDiciembreVersion = COBERTURA_DICIEMBRE_VERSION;
    try { localStorage.setItem(KEY,JSON.stringify(estado)); } catch {}
    return estado;
  }

  function defaultState() {
    const done = {};
    const auth = DATA.groups.find(g => g.name === "Autenticación");
    if (auth) auth.subgroups.forEach(s => s.endpoints.forEach(e => done[e.id] = true));
    const dashboard = DATA.groups.find(g => g.name === "Dashboard");
    if (dashboard) dashboard.subgroups.forEach(sub => sub.endpoints.forEach(ep => {
      done[ep.id] = true;
    }));
    const agenda = DATA.groups.find(g => g.name === "Agenda");
    if (agenda) agenda.subgroups.forEach(s => s.endpoints.forEach(e => {
      if (!AGENDA_RECEPCION_PENDIENTE.has(e.id)) done[e.id] = true;
    }));
    SISTEMA_QA_BASICO_IDS.forEach(id => { done[id] = true; });
    COBERTURA_MODULOS_V1.forEach(id=>{done[id]=true;});
    COBERTURA_DICIEMBRE_20261203.forEach(id=>{done[id]=true;});
    const laboratorio = ["ep-154","ep-155","ep-156","ep-157","ep-158","ep-159","ep-160","ep-161","ep-162","ep-163","ep-164","ep-165","ep-166","ep-167","ep-168","ep-169","ep-170","ep-171","ep-172","ep-173"];
    laboratorio.forEach(id => { done[id] = true; });
    return { done, updatedAt: null };
  }

  function migrarLaboratorioPublicado(estado) {
    if ((estado.laboratorioPublicacionVersion || 0) >= 1) return estado;
    const grupo = DATA.groups.find(g => g.name === "Laboratorio");
    if (grupo) grupo.subgroups.forEach(sub => sub.endpoints.forEach(ep => { estado.done[ep.id] = true; }));
    estado.laboratorioPublicacionVersion = 1;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  function migrarOrdenesPublicado(estado) {
    if ((estado.ordenesPublicacionVersion || 0) >= 2) return estado;
    const grupo = DATA.groups.find(g => g.name === "Órdenes y rechazos");
    const pendientes = new Set();
    if (grupo) grupo.subgroups.forEach(sub => sub.endpoints.forEach(ep => {
      estado.done[ep.id] = !pendientes.has(ep.id);
    }));
    estado.ordenesPublicacionVersion = 2;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  function migrarPacientesTrackingPublicado(estado) {
    if ((estado.pacientesTrackingPublicacionVersion || 0) >= 1) return estado;
    for (const nombre of ["Pacientes y ficha clínica", "Tracking / Trazabilidad"]) {
      const grupo = DATA.groups.find(g => g.name === nombre);
      if (!grupo) continue;
      grupo.subgroups.forEach(sub => sub.endpoints.forEach(ep => { estado.done[ep.id] = true; }));
    }
    estado.pacientesTrackingPublicacionVersion = 1;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  function migrarConfiguracionPublicada(estado) {
    if ((estado.configuracionPublicacionVersion || 0) >= 1) return estado;
    const grupos = ["System Config", "Configuración general", "Configuración laboratorio"];
    for (const nombre of grupos) {
      const grupo = DATA.groups.find(g => g.name === nombre);
      if (grupo) grupo.subgroups.forEach(sub => sub.endpoints.forEach(ep => { estado.done[ep.id] = true; }));
    }
    estado.configuracionPublicacionVersion = 1;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  function migrarEtiquetadoPublicado(estado) {
    if ((estado.etiquetadoPublicacionVersion || 0) >= 1) return estado;
    const grupo = DATA.groups.find(g => g.name === "Etiquetado / Impresión");
    if (grupo) grupo.subgroups.forEach(sub => sub.endpoints.forEach(ep => { estado.done[ep.id] = true; }));
    estado.etiquetadoPublicacionVersion = 1;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  function migrarConexionesPublicado(estado) {
    if ((estado.conexionesPublicacionVersion || 0) >= 1) return estado;
    const grupo = DATA.groups.find(g => g.name === "Conexiones / Integraciones");
    if (grupo) grupo.subgroups.forEach(sub => sub.endpoints.forEach(ep => { estado.done[ep.id] = true; }));
    estado.conexionesPublicacionVersion = 1;
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch {}
    return estado;
  }

  function loadSavedState() {
    const migrarPublicacionesPrevias = estado =>
      migrarEtiquetadoPublicado(migrarConfiguracionPublicada(migrarPacientesTrackingPublicado(migrarOrdenesPublicado(migrarLaboratorioPublicado(migrarAvanceDiciembre(migrarCoberturaModulos(migrarSistemaPublicado(
        migrarDashboardPublicado(migrarAgendaPublicada(estado))))))))));
    const migrarPublicaciones = estado => migrarConexionesPublicado(migrarPublicacionesPrevias(estado));
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return migrarPublicaciones(defaultState());
      const parsed = JSON.parse(raw);
      // Respetar checks modificados manualmente luego de la migracion inicial.
      if (!parsed || !parsed.done || typeof parsed.done !== "object")
        return migrarPublicaciones(defaultState());
      const base = defaultState();
      return migrarPublicaciones({ ...base, ...parsed, done: { ...base.done, ...parsed.done } });
    } catch {
      return migrarPublicaciones(defaultState());
    }
  }

  let savedState = loadSavedState();
  let draftState = JSON.parse(JSON.stringify(savedState));

  function state() { return draftState; }

  async function sha256(text) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2,"0")).join("");
  }

  function endpointCount(sub){ return sub.endpoints.length; }
  function subProgress(sub){
    if (!sub.endpoints.length) return 0;
    return sub.endpoints.filter(e => !!state().done[e.id]).length / sub.endpoints.length;
  }
  function groupProgress(group){
    if (!group.subgroups.length) return 0;
    return group.subgroups.reduce((a,s) => a + subProgress(s),0) / group.subgroups.length;
  }
  function totalProgress(){
    if (!DATA.groups.length) return 0;
    return DATA.groups.reduce((a,g) => a + groupProgress(g),0) / DATA.groups.length;
  }
  function allEndpoints(){
    return DATA.groups.flatMap(g => g.subgroups.flatMap(s => s.endpoints.map(e => ({...e,group:g,subgroup:s}))));
  }
  function pct(v){ return (v*100).toFixed(2)+"%"; }
  function esc(v){ return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function showToast(msg){
    const t=$("toast");
    t.textContent=msg;
    t.classList.add("show");
    setTimeout(()=>t.classList.remove("show"),1800);
  }

  function updateEditUI(){
    const lockBtn = $("lockBtn");
    $("saveBtn").disabled = !editing || !dirty;
    $("resetBtn").disabled = !editing;
    lockBtn.textContent = editing ? "🔓 Edición habilitada" : "🔒 Modo lectura";
    $("dirtyStatus").textContent = dirty ? "Cambios pendientes de guardar" : "Sin cambios pendientes";
  }

  function renderSummary(){
    const all=allEndpoints();
    const done=all.filter(x=>state().done[x.id]).length;
    const gp=DATA.groups.map(groupProgress);
    const completeGroups=gp.filter(v=>v===1).length;
    const total=totalProgress();

    $("totalPct").textContent=pct(total);
    $("totalBar").style.width=pct(total);
    $("doneCount").textContent=done+" / "+DATA.baseline;
    $("rawPct").textContent=((done/DATA.baseline)*100).toFixed(2)+"% bruto";
    $("groupsDone").textContent=completeGroups+" / "+DATA.groups.length;
    $("lastUpdate").textContent=savedState.updatedAt ? new Date(savedState.updatedAt).toLocaleString("es-CL") : "Sin guardado";
  }

  function renderGroupCards(){
    const host=$("groupCards"); host.innerHTML="";
    DATA.groups.forEach((g,index)=>{
      const p=groupProgress(g);
      const eps=g.subgroups.flatMap(s=>s.endpoints);
      const done=eps.filter(e=>state().done[e.id]).length;
      const card=document.createElement("article");
      card.className="group-card"+(openGroup===g.name?" active":"");
      card.innerHTML=`
        <div class="name">${index+1}. ${esc(g.name)}</div>
        <div class="pct">${pct(p)}</div>
        <div class="bar"><i style="width:${pct(p)}"></i></div>
        <div class="meta">${done}/${eps.length} endpoints · ${g.subgroups.length} subgrupos</div>`;
      const cardNote = noteButton(g.name);
      if (cardNote) card.appendChild(cardNote);
      card.addEventListener("click",()=>{
        openGroup=openGroup===g.name?null:g.name;
        renderAll();
        document.querySelector(".table-section").scrollIntoView({behavior:"smooth",block:"start"});
      });
      host.appendChild(card);
    });
  }

  function renderTable(){
    const tbody=$("endpointTable"); tbody.innerHTML="";
    let any=false;

    DATA.groups.forEach(g=>{

      any=true;

      const expanded=openGroup===g.name;
      const gp=groupProgress(g);
      const eps=g.subgroups.flatMap(s=>s.endpoints);
      const doneCount=eps.filter(e=>state().done[e.id]).length;

      const gh=document.createElement("tr");
      gh.className="group-row";
      gh.innerHTML=`<td class="center"><span class="group-toggle">${expanded?"▼":"▶"}</span></td>
        <td colspan="5">${esc(g.name)} · ${pct(gp)} · ${doneCount}/${eps.length} endpoints</td>`;
      const rowNote = noteButton(g.name);
      if (rowNote) gh.querySelector("td[colspan]").appendChild(rowNote);
      gh.addEventListener("click",()=>{
        openGroup=expanded?null:g.name;
        renderAll();
      });
      tbody.appendChild(gh);

      if(!expanded)return;

      g.subgroups.forEach(s=>{
        const visible=s.endpoints;
        if(!visible.length)return;

        const sh=document.createElement("tr");
        sh.className="subhead";
        sh.innerHTML=`<td></td><td colspan="5">${esc(s.name)} · ${pct(subProgress(s))} · ${s.endpoints.filter(e=>state().done[e.id]).length}/${s.endpoints.length}</td>`;
        tbody.appendChild(sh);

        visible.forEach(e=>{
          const done=!!state().done[e.id];
          const tr=document.createElement("tr");
          if(done)tr.className="done";
          tr.innerHTML=`
            <td></td>
            <td>${esc(s.name)}</td>
            <td><span class="method">${esc(e.method)}</span></td>
            <td><code>${esc(e.path)}</code></td>
            <td><span class="state ${done?"ok":"pending"}">${done?"TERMINADO":"PENDIENTE"}</span></td>
            <td class="center"><input class="check" type="checkbox" ${done?"checked":""} ${editing?"":"disabled"} aria-label="Terminado"></td>`;
          tr.querySelector(".check").addEventListener("change",ev=>{
            draftState.done[e.id]=ev.target.checked;
            dirty=JSON.stringify(draftState.done)!==JSON.stringify(savedState.done);
            renderAll();
          });
          tbody.appendChild(tr);
        });
      });
    });

    if(!any){
      const tr=document.createElement("tr");
      tr.className="empty-row";
      tr.innerHTML='<td colspan="6">No hay endpoints disponibles.</td>';
      tbody.appendChild(tr);
    }
  }

  function renderAll(){
    renderSummary();
    renderGroupCards();
    renderTable();
    updateEditUI();
  }

  async function unlock(){
    if(editing){
      editing=false;
      draftState=JSON.parse(JSON.stringify(savedState));
      dirty=false;
      renderAll();
      showToast("Edición bloqueada");
      return;
    }
    const pass=prompt("Clave de edición:");
    if(pass===null)return;
    const hash=await sha256(pass);
    if(hash!==PASSWORD_SHA256){
      alert("Clave incorrecta.");
      return;
    }
    editing=true;
    renderAll();
    showToast("Edición habilitada");
  }

  function saveChanges(){
    if(!editing||!dirty)return;
    savedState=JSON.parse(JSON.stringify(draftState));
    savedState.updatedAt=new Date().toISOString();
    draftState=JSON.parse(JSON.stringify(savedState));
    localStorage.setItem(KEY,JSON.stringify(savedState));
    dirty=false;
    renderAll();
    showToast("Cambios guardados");
  }

  function exportState(){
    const payload={
      format:"TrackingPythonToNet-state",
      version:2,
      exportedAt:new Date().toISOString(),
      baseline:DATA.baseline,
      done:savedState.done,
      updatedAt:savedState.updatedAt
    };
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="TrackingPythonToNet-state-"+new Date().toISOString().slice(0,10)+".json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importState(file){
    if(!editing){
      alert("Desbloquea la edición antes de importar un estado.");
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const parsed=JSON.parse(reader.result);
        if(!parsed.done||typeof parsed.done!=="object")throw new Error("Formato inválido");
        draftState={...savedState,done:parsed.done,updatedAt:savedState.updatedAt};
        dirty=true;
        renderAll();
        showToast("Estado importado como borrador");
      }catch(e){
        alert("No se pudo importar el archivo: "+e.message);
      }
    };
    reader.readAsText(file);
  }

  $("groupNoteClose").addEventListener("click", () => $("groupNoteDialog").close());
  $("groupNoteDialog").addEventListener("close", () => {
    if (previousNoteFocus && previousNoteFocus.isConnected) previousNoteFocus.focus();
    previousNoteFocus = null;
  });
  $("groupNoteDialog").addEventListener("click", event => {
    if (event.target === $("groupNoteDialog")) $("groupNoteDialog").close();
  });

  $("lockBtn").addEventListener("click",unlock);
  $("saveBtn").addEventListener("click",saveChanges);
  $("exportBtn").addEventListener("click",exportState);
  $("importInput").addEventListener("change",e=>{
    const f=e.target.files&&e.target.files[0];
    if(f)importState(f);
    e.target.value="";
  });
  $("resetBtn").addEventListener("click",()=>{
    if(!editing)return;
    if(!confirm("¿Reiniciar los checks al estado base publicado? Autenticación, Dashboard y 47 rutas de Agenda quedarán marcados; recepción seguirá pendiente."))return;
    draftState=defaultState();
    dirty=true;
    renderAll();
  });
  $("closeAllBtn").addEventListener("click",()=>{
    openGroup=null;
    renderAll();
  });

  window.addEventListener("beforeunload",e=>{
    if(!dirty)return;
    e.preventDefault();
    e.returnValue="";
  });

  renderAll();
})();

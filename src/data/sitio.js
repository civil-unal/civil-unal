// Única fuente de contactos, enlaces propios y datos del programa
const wa = (celular) => `https://wa.me/57${celular}`;
const instagram = (cuenta) => ({ cuenta: `@${cuenta}`, url: `https://www.instagram.com/${cuenta}` });

export const SITIO = {
  nombre: 'Civil Medellín',
  autor: { nombre: 'Santiago Escobar Arias', instagram: instagram('s_escobar__'), github: 'https://github.com/S3scobar', correo: 'saescobara@unal.edu.co' },
  /** Enlace del drive de recursos. Con null, la web avisa que viene pronto. */
  drive: 'https://drive.google.com/drive/folders/1cbe7Yjn4gsROSRpwWSRed0yKg6yajvT-',
  instagram: instagram('ing.civil_unalmed'),
  whatsapp: 'https://chat.whatsapp.com/Fz57tFRiyv77yi9MIgbnNH',
  representantes: [
    { nombre: 'Santiago Aguilar Bedoya', celular: '305 244 8640', url: wa('3052448640') },
    { nombre: 'Dawin Santiago Mosquera', celular: '321 819 9848', url: wa('3218199848') },
  ],
  grupos: [
    {
      sigla: 'CPIS', nombre: 'Centro de Proyectos de Investigación Sísmica', instagram: instagram('cpis_unalmed'),
      texto: 'Si te llaman los sismos y cómo responden las estructuras, este es tu parche.',
    },
    {
      sigla: 'CAT', nombre: 'Consultorio de Asesoría Técnica', instagram: instagram('cat_unalmed'),
      texto: 'Para llevar lo que ves en clase a casos reales con acompañamiento técnico.',
    },
  ],
  programa: {
    titulo: 'Ingeniero(a) Civil', creditos: 180, semestres: 10, codigoSia: '3530', snies: '117', creacion: 1911,
    contacto: { areaCurricular: 'areasfm_med@unal.edu.co', estudiantes: 'fmcontigo_med@unal.edu.co' },
    enlaces: {
      pagina: 'https://old-minas.medellin.unal.edu.co/formacion/pregrado/ingenieriacivil',
      malla: 'https://old-minas.medellin.unal.edu.co/images/2026/mallas_pregrado/Actualizadas/18-08-2026/Programa_Curricular_Ingenieria_Civil_2026_2.pdf',
      pep: 'https://old-minas.medellin.unal.edu.co/descargas/PEP/PEPIngenieriaCivil.pdf',
      investigacion: 'https://old-minas.medellin.unal.edu.co/vicedecanaturadeinvestigacion/index.php/investigacion-fm/grupos-de-investigacion/15-ingenieria-civil',
      tutorias: 'https://sites.google.com/unal.edu.co/gea-unal-sede-medellin/tutorías',
    },
  },
};

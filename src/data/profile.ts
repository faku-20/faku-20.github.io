export const profile = {
  name: 'Facundo Pérez',
  location: 'Montevideo, Uruguay',
  cv: '/archivos/Pérez_Facundo_CV.pdf',
  photo: '/imagenes/facundo-profile-balanced.webp',
  github: 'https://github.com/faku-20',
  linkedin: 'https://www.linkedin.com/in/facundo-p%C3%A9rez-a61498253/',
  email: 'facuperezaddiego@gmail.com',
} as const;
export const navigation = [
  { href: '/', label: 'Inicio', pages: ['index'] },
  { href: '/proyectos.html', label: 'Proyectos', pages: ['proyectos','ltecobike','ltecobike-web','sglab','sigto','steam','automotora'] },
  { href: '/homelab.html', label: 'Homelab', pages: ['homelab'] },
  { href: '/sobre-mi.html', label: 'Sobre mí', pages: ['sobre-mi','conocimientos','estudios','intereses'] },
  { href: '/formulario.html', label: 'Contacto', pages: ['formulario'] },
] as const;

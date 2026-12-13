import { config, collection, singleton, fields } from '@keystatic/core';

// Se define en Vercel como "equipo/proyecto" de Keystatic Cloud
const proyecto = import.meta.env.PUBLIC_KEYSTATIC_PROJECT;

export default config({
  storage: proyecto ? { kind: 'cloud' } : { kind: 'local' },
  cloud: proyecto ? { project: proyecto } : undefined,
  ui: { brand: { name: 'Ágora' } },
  collections: {
    articulos: collection({
      label: 'Artículos',
      slugField: 'title',
      path: 'content/articulos/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'fecha'],
      schema: {
        title: fields.slug({ name: { label: 'Título' } }),
        resumen: fields.text({ label: 'Resumen', multiline: true }),
        categoria: fields.select({
          label: 'Disciplina',
          defaultValue: 'filosofia',
          options: [
            { label: 'Filosofía', value: 'filosofia' },
            { label: 'Historia', value: 'historia' },
            { label: 'Sociología', value: 'sociologia' },
            { label: 'Filosofía política', value: 'filosofia-politica' },
            { label: 'Reseñas', value: 'resenas' },
          ],
        }),
        subcategoria: fields.text({ label: 'Subcategoría' }),
        etiquetas: fields.array(fields.text({ label: 'Etiqueta' }), { label: 'Etiquetas', itemLabel: (p) => p.value }),
        fecha: fields.date({ label: 'Fecha de publicación', defaultValue: { kind: 'today' }, validation: { isRequired: true } }),
        portada: fields.image({ label: 'Imagen de portada', directory: 'public/img/articulos', publicPath: '/img/articulos/' }),
        destacado: fields.checkbox({ label: 'Mostrar en Ensayos destacados' }),
        borrador: fields.checkbox({ label: 'Borrador (no se muestra)' }),
        content: fields.markdoc({ label: 'Texto', options: { image: { directory: 'public/img/articulos', publicPath: '/img/articulos/' } } }),
      },
    }),
  },
  singletons: {
    ajustes: singleton({
      label: 'Datos de la revista y del autor',
      path: 'content/ajustes/sitio',
      format: { data: 'json' },
      schema: {
        nombre: fields.text({ label: 'Nombre de la revista' }),
        lema: fields.text({ label: 'Subtítulo' }),
        firma: fields.text({ label: 'Nombre del autor en los artículos' }),
        pie: fields.text({ label: 'Nombre en el pie de página' }),
        biografia: fields.text({ label: 'Sobre el autor', multiline: true }),
        foto: fields.image({ label: 'Foto del autor', directory: 'public/img', publicPath: '/img/' }),
        correo: fields.text({ label: 'Correo de contacto' }),
        redes: fields.array(
          fields.object({ nombre: fields.text({ label: 'Red' }), enlace: fields.url({ label: 'Enlace' }) }),
          { label: 'Redes sociales', itemLabel: (p) => p.fields.nombre.value },
        ),
      },
    }),
  },
});

import { createReader } from '@keystatic/core/reader';
import Markdoc, { type Config, type Tag as Etiqueta } from '@markdoc/markdoc';
import config from '../../keystatic.config';

declare const process: { cwd(): string };
const reader = createReader(process.cwd(), config);

export const categorias = {
  filosofia: { nombre: 'Filosofía', texto: 'Metafísica, conocimiento, ética y antropología.', seo: 'Artículos y ensayos de filosofía: metafísica, conocimiento, ética y antropología, en El Ágora del Pensamiento.' },
  historia: { nombre: 'Historia', texto: 'Del Perú y el mundo a Piura y su patrimonio.', seo: 'Artículos de historia del Perú y del mundo, de Piura y su patrimonio, en El Ágora del Pensamiento.' },
  sociologia: { nombre: 'Sociología', texto: 'Cultura, identidad, religión y sociedad.', seo: 'Artículos de sociología sobre cultura, identidad, religión y sociedad, en El Ágora del Pensamiento.' },
  'filosofia-politica': { nombre: 'Filosofía política', texto: 'Estado, legitimidad, justicia y libertad.', seo: 'Reflexiones de filosofía política sobre el Estado, la legitimidad, la justicia y la libertad.' },
  'gestion-cultural': { nombre: 'Gestión Cultural', texto: 'Patrimonio, políticas culturales y gestión de la cultura.', seo: 'Artículos de gestión cultural sobre patrimonio, políticas culturales y gestión de la cultura, en El Ágora del Pensamiento.' },
  resenas: { nombre: 'Reseñas', texto: 'Libros, textos clásicos y autores.', seo: 'Reseñas críticas de libros, textos clásicos y autores, en El Ágora del Pensamiento.' },
};

export const ajustes = async () => (await reader.singletons.ajustes.read())!;

/** Publicados: sin borradores, del más reciente al más antiguo */
export async function articulos() {
  const todos = await reader.collections.articulos.all();
  return todos.filter((a) => !a.entry.borrador).sort((a, b) => b.entry.fecha.localeCompare(a.entry.fecha));
}
export type Articulo = Awaited<ReturnType<typeof articulos>>[number];

type Nodo = Awaited<ReturnType<Articulo['entry']['content']>>['node'];
const { Tag } = Markdoc;

const reglas: Config = {
  tags: {
    // Bloque «Imagen con pie» del editor
    figura: {
      selfClosing: true,
      attributes: { imagen: { type: String }, alt: { type: String }, pie: { type: String } },
      transform(node: any) {
        const { imagen, alt, pie } = node.attributes;
        if (!imagen) return null;
        const hijos: Etiqueta[] = [new Tag('img', { src: imagen, alt: alt ?? '', loading: 'lazy', decoding: 'async' })];
        if (pie) hijos.push(new Tag('figcaption', {}, [pie]));
        return new Tag('figure', {}, hijos);
      },
    },
  },
  nodes: {
    // Imágenes insertadas directamente: el «título» de la imagen se muestra como pie
    image: {
      attributes: { src: { type: String }, alt: { type: String }, title: { type: String } },
      transform(node: any) {
        const { src, alt, title } = node.attributes;
        const img = new Tag('img', { src, alt: alt ?? '', loading: 'lazy', decoding: 'async' });
        return title ? new Tag('span', { class: 'con-pie' }, [img, new Tag('span', { class: 'pie' }, [title])]) : img;
      },
    },
  },
};

const aHtml = (node: Nodo) => Markdoc.renderers.html(Markdoc.transform(node as any, reglas));

export const cuerpo = async (a: Articulo) => aHtml((await a.entry.content()).node);

export async function bibliografia(a: Articulo) {
  const html = aHtml((await a.entry.bibliografia()).node);
  return html.replace(/<[^>]+>/g, '').trim() ? html : '';
}

export const fechaLarga = (f: string) =>
  new Date(f + 'T12:00:00Z').toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Migas de pan (datos estructurados) a partir de pares [nombre, ruta] */
export const migas = (site: URL, pasos: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Inicio', '/'] as [string, string], ...pasos].map(([name, ruta], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(ruta, site).href })),
});

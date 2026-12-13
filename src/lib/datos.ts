import { createReader } from '@keystatic/core/reader';
import Markdoc, { type Config, type Tag as Etiqueta } from '@markdoc/markdoc';
import config from '../../keystatic.config';

declare const process: { cwd(): string };
const reader = createReader(process.cwd(), config);

export const categorias = {
  filosofia: { nombre: 'Filosofía', texto: 'Metafísica, conocimiento, ética y antropología.' },
  historia: { nombre: 'Historia', texto: 'Del Perú y el mundo a Piura y su patrimonio.' },
  sociologia: { nombre: 'Sociología', texto: 'Cultura, identidad, religión y sociedad.' },
  'filosofia-politica': { nombre: 'Filosofía política', texto: 'Estado, legitimidad, justicia y libertad.' },
  resenas: { nombre: 'Reseñas', texto: 'Libros, textos clásicos y autores.' },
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
        const hijos: Etiqueta[] = [new Tag('img', { src: imagen, alt: alt ?? '', loading: 'lazy' })];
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
        const img = new Tag('img', { src, alt: alt ?? '', loading: 'lazy' });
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

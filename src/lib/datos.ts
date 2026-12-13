import { createReader } from '@keystatic/core/reader';
import Markdoc from '@markdoc/markdoc';
import config from '../../keystatic.config';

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

export async function cuerpo(a: Articulo) {
  const { node } = await a.entry.content();
  return Markdoc.renderers.html(Markdoc.transform(node));
}

export const fechaLarga = (f: string) =>
  new Date(f + 'T12:00:00Z').toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

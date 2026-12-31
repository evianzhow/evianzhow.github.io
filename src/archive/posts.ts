import matter from 'gray-matter';
import { marked } from 'marked';
const files = import.meta.glob('./posts/*.{markdown,md}', { eager: true, query: '?raw', import: 'default' });
export const posts = Object.entries(files).map(([file, raw]) => {
 const {data, content} = matter(raw as string);
 const slug = file.split('/').pop()!.replace(/\.(markdown|md)$/, '').slice(11);
 const date = String(data.date).slice(0, 10);
 return {
   slug,
   permalink: String(data.permalink || `/${slug}/`),
   title: String(data.title),
   description: String(data.description || data.title),
   date,
   year: date.slice(0, 4),
   tags: Array.isArray(data.tags) ? data.tags : [],
   html: marked.parse(content) as string,
 };
}).sort((a,b) => b.date.localeCompare(a.date));


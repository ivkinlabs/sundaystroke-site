import { SUNDAY_PAGES } from '../../../data/sunday';
import { TEXT_CARDS, sundayCard } from '../../../data/textCards';
import { textCardPng } from '../../../lib/textCard';
import type { APIRoute, GetStaticPaths } from 'astro';
import type { TextCard } from '../../../types/textCard';

interface Props extends Record<string, unknown> {
  card: TextCard;
}

export const getStaticPaths = (() =>
  [...TEXT_CARDS, ...SUNDAY_PAGES.map((issue) => sundayCard(issue.slug))].map((card) => ({ params: { card: card.file }, props: { card } }))) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = async ({ props }) =>
  new Response(await textCardPng(props.card), { headers: { 'Content-Type': 'image/png' } });

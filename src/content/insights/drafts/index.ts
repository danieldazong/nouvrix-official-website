import type { Article } from '../types';
import { article as beforeYouBuildAnApp } from './before-you-build-an-app';

/** Unapproved drafts. Built only into protected Previews and local development. */
export const DRAFT_ARTICLES: Article[] = [beforeYouBuildAnApp];

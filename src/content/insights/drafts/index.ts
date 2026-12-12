import type { Article } from '../types';
import { article as beforeYouBuildAnApp } from './before-you-build-an-app';
import { article as customSoftwareVsSaas } from './custom-software-vs-saas';
import { article as processesWorthAutomating } from './which-business-processes-worth-automating';
import { article as reliableAiAgents } from './what-makes-an-ai-agent-reliable';
import { article as mvpTrap } from './the-mvp-trap';
import { article as afterLaunch } from './what-happens-after-software-launch';
import { article as aiAnswers } from './ai-answers-across-your-documents';

/** Unapproved drafts. Built only into protected Previews and local development. */
export const DRAFT_ARTICLES: Article[] = [beforeYouBuildAnApp, customSoftwareVsSaas, processesWorthAutomating, reliableAiAgents, mvpTrap, afterLaunch, aiAnswers];

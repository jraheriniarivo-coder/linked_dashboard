import {
  JANUARY_PLANNING_DAYS,
  JANUARY_PLANNING_META,
  NEXT_STEPS_HEADLINE,
  NEXT_STEPS_MILESTONES,
  NextStepMilestone,
  PlanningDayItem,
} from '../data/nextStepsPlan';
import {
  CohortAnalysis,
  ReportConfig,
  ReportTextOverrides,
  RoadmapDayItem,
} from '../types/dashboard';

export const DEFAULT_ROADMAP_DAYS: RoadmapDayItem[] = [
  {
    day: 'Jour 1',
    title: 'Relation Client',
    summary: 'Fondamentaux expérience client, posture de service et fidélisation.',
  },
  {
    day: 'Jour 2',
    title: 'Communication',
    summary: 'Posture vocale, référentiel DIVA, écoute active et reformulation.',
  },
  {
    day: 'Jour 3',
    title: 'Recouvrement',
    summary: 'Profils débiteurs, structure en 7 temps et négociation ferme.',
  },
  {
    day: 'Jour 4',
    title: 'Situations Complexes',
    summary: 'Méthode FOS, désamorçage émotionnel et protocole des 5 R.',
  },
  {
    day: 'Jour 5',
    title: 'Évaluation finale',
    summary: 'Mises en situation évaluées, synthèse et feuille de route.',
  },
];

export const DEFAULT_ROADMAP_SUMMARY =
  'Logique de montée en compétences : diagnostic initial des réflexes métier, ancrage vocal (DIVA), structuration de l’appel en 7 temps, gestion des situations tendues (FOS / 5 R) puis validation en mise en situation réelle.';

export interface ResolvedReportExtras {
  roadmapDays: RoadmapDayItem[];
  roadmapSummary: string;
  nextStepsHeadline: string;
  nextStepsMilestones: NextStepMilestone[];
  januaryPlanningMeta: {
    title: string;
    subtitle: string;
  };
  januaryPlanningDays: PlanningDayItem[];
}

export function resolveReportContent(
  analysis: CohortAnalysis,
  config: ReportConfig
): { analysis: CohortAnalysis; extras: ResolvedReportExtras } {
  const ov = config.textOverrides;
  if (!ov) {
    return {
      analysis,
      extras: {
        roadmapDays: DEFAULT_ROADMAP_DAYS,
        roadmapSummary: DEFAULT_ROADMAP_SUMMARY,
        nextStepsHeadline: NEXT_STEPS_HEADLINE,
        nextStepsMilestones: NEXT_STEPS_MILESTONES,
        januaryPlanningMeta: JANUARY_PLANNING_META,
        januaryPlanningDays: JANUARY_PLANNING_DAYS,
      },
    };
  }

  const executiveNarrative =
    ov.executiveNarrativeText !== undefined
      ? ov.executiveNarrativeText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
      : analysis.executiveNarrative;

  const learnerOverrides = ov.learnerOverrides || {};
  const learnerAnalyses = analysis.learnerAnalyses.map((item) => {
    const lOv = learnerOverrides[item.emailKey];
    if (!lOv) return item;
    return {
      ...item,
      automatedSummary:
        lOv.automatedSummary !== undefined
          ? lOv.automatedSummary
          : item.automatedSummary,
      operationalAdvice:
        lOv.operationalAdvice !== undefined
          ? lOv.operationalAdvice
          : item.operationalAdvice,
    };
  });

  return {
    analysis: {
      ...analysis,
      executiveHeadline:
        ov.executiveHeadline !== undefined
          ? ov.executiveHeadline
          : analysis.executiveHeadline,
      executiveNarrative,
      pullQuote: ov.pullQuote !== undefined ? ov.pullQuote : analysis.pullQuote,
      moduleNarrative:
        ov.moduleNarrative !== undefined
          ? ov.moduleNarrative
          : analysis.moduleNarrative,
      transferNarrative:
        ov.transferNarrative !== undefined
          ? ov.transferNarrative
          : analysis.transferNarrative,
      recommendations:
        ov.recommendations !== undefined
          ? ov.recommendations
          : analysis.recommendations,
      learnerAnalyses,
    },
    extras: {
      roadmapDays:
        ov.roadmapDays !== undefined ? ov.roadmapDays : DEFAULT_ROADMAP_DAYS,
      roadmapSummary:
        ov.roadmapSummary !== undefined
          ? ov.roadmapSummary
          : DEFAULT_ROADMAP_SUMMARY,
      nextStepsHeadline:
        ov.nextStepsHeadline !== undefined
          ? ov.nextStepsHeadline
          : NEXT_STEPS_HEADLINE,
      nextStepsMilestones:
        ov.nextStepsMilestones !== undefined
          ? ov.nextStepsMilestones
          : NEXT_STEPS_MILESTONES,
      januaryPlanningMeta:
        ov.januaryPlanningMeta !== undefined
          ? ov.januaryPlanningMeta
          : JANUARY_PLANNING_META,
      januaryPlanningDays:
        ov.januaryPlanningDays !== undefined
          ? ov.januaryPlanningDays
          : JANUARY_PLANNING_DAYS,
    },
  };
}

export function countReportOverrides(overrides?: ReportTextOverrides): number {
  if (!overrides) return 0;
  let count = 0;
  if (overrides.executiveHeadline !== undefined) count++;
  if (overrides.executiveNarrativeText !== undefined) count++;
  if (overrides.pullQuote !== undefined) count++;
  if (overrides.roadmapDays !== undefined) count++;
  if (overrides.roadmapSummary !== undefined) count++;
  if (overrides.moduleNarrative !== undefined) count++;
  if (overrides.transferNarrative !== undefined) count++;
  if (overrides.recommendations !== undefined) count++;
  if (overrides.nextStepsHeadline !== undefined) count++;
  if (overrides.nextStepsMilestones !== undefined) count++;
  if (overrides.januaryPlanningMeta !== undefined) count++;
  if (overrides.januaryPlanningDays !== undefined) count++;

  if (overrides.learnerOverrides) {
    Object.values(overrides.learnerOverrides).forEach((entry) => {
      if (entry.automatedSummary !== undefined) count++;
      if (entry.operationalAdvice !== undefined) count++;
    });
  }
  return count;
}

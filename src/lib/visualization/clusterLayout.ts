import { SKILL_CATEGORIES } from "@/config/technologies";
import type {
  ClusterAnchor,
  ClusterNodePlacement,
  StageDimensions,
  TechnologyGraphNode,
} from "@/types/ecosystem";
import type { SkillCategoryId } from "@/types/technology";
import { clampPointToBounds, resolvePairwiseCollisions } from "./collisionDetection";

export interface ClusterLayoutResult {
  readonly anchors: readonly ClusterAnchor[];
  readonly placements: readonly ClusterNodePlacement[];
  readonly nodeRadiusPx: number;
}

/**
 * Deterministic Category Cluster layout algorithm (Prompt 27 Sections 35–37).
 *
 * - Preserves canonical `SKILL_CATEGORIES` ordering (never randomizes across renders).
 * - Places category cluster anchors evenly around the central identity on radial arcs
 *   (or cleanly centered when only 1 category is focused).
 * - Positions each category's nodes around its anchor and runs iterative pairwise
 *   collision resolution + boundary clamping so zero nodes overlap or clip focus rings.
 */
export function computeClusterLayout(
  nodes: readonly TechnologyGraphNode[],
  stage: StageDimensions,
  options?: {
    nodeRadiusPx?: number;
    centerExclusionRadius?: number;
  }
): ClusterLayoutResult {
  const nodeRadiusPx = options?.nodeRadiusPx ?? (stage.width < 520 ? 23 : 28);
  const centerExclusionRadius = options?.centerExclusionRadius ?? (stage.width < 520 ? 44 : 60);

  // Group nodes deterministically by preferredClusterId in canonical SKILL_CATEGORIES order
  const grouped = new Map<SkillCategoryId, TechnologyGraphNode[]>();
  for (const cat of SKILL_CATEGORIES) {
    grouped.set(cat.id, []);
  }
  for (const node of nodes) {
    const bucket = grouped.get(node.preferredClusterId) ?? [];
    bucket.push(node);
    grouped.set(node.preferredClusterId, bucket);
  }

  const activeCategories = SKILL_CATEGORIES.filter((cat) => (grouped.get(cat.id)?.length ?? 0) > 0);
  if (activeCategories.length === 0) {
    return { anchors: [], placements: [], nodeRadiusPx };
  }

  const cx = stage.width / 2;
  const cy = stage.height / 2;
  const padX = nodeRadiusPx + 42;
  const padY = nodeRadiusPx + 46;

  const anchorRadiusX = Math.max(96, stage.width * 0.31);
  const anchorRadiusY = Math.max(90, stage.height * 0.3);

  const anchors: ClusterAnchor[] = [];
  const rawPlacements: ClusterNodePlacement[] = [];

  if (activeCategories.length === 1) {
    const cat = activeCategories[0]!;
    const catNodes = grouped.get(cat.id)!;
    const ringR = Math.min(stage.width, stage.height) * 0.28;

    anchors.push({
      categoryId: cat.id,
      label: cat.title,
      shortLabel: cat.shortTitle,
      count: catNodes.length,
      cx: Number(cx.toFixed(2)),
      cy: Number(cy.toFixed(2)),
      labelX: Number(cx.toFixed(2)),
      labelY: Number(Math.max(24, cy - ringR - nodeRadiusPx - 28).toFixed(2)),
    });

    catNodes.forEach((node, idx) => {
      const angle = -Math.PI / 2 + (idx / Math.max(catNodes.length, 1)) * Math.PI * 2;
      const pt = clampPointToBounds(
        cx + Math.cos(angle) * Math.max(ringR, centerExclusionRadius + nodeRadiusPx + 24),
        cy + Math.sin(angle) * Math.max(ringR, centerExclusionRadius + nodeRadiusPx + 24),
        stage,
        padX,
        padY
      );
      rawPlacements.push({
        id: node.id,
        categoryId: cat.id,
        x: pt.x,
        y: pt.y,
        radius: nodeRadiusPx,
      });
    });
  } else {
    const count = activeCategories.length;
    activeCategories.forEach((cat, catIdx) => {
      const catNodes = grouped.get(cat.id)!;
      const theta = -Math.PI / 2 + (catIdx / count) * Math.PI * 2;
      const rawAnchorX = cx + Math.cos(theta) * anchorRadiusX;
      const rawAnchorY = cy + Math.sin(theta) * anchorRadiusY;
      const clampedAnchor = clampPointToBounds(rawAnchorX, rawAnchorY, stage, padX + 20, padY + 18);

      const subRadius = catNodes.length === 1 ? 0 : Math.min(82, 42 + catNodes.length * 11);
      const labelOffsetY =
        clampedAnchor.y < cy ? -(subRadius + nodeRadiusPx + 30) : subRadius + nodeRadiusPx + 36;
      const labelY = Math.min(stage.height - 18, Math.max(20, clampedAnchor.y + labelOffsetY));

      anchors.push({
        categoryId: cat.id,
        label: cat.title,
        shortLabel: cat.shortTitle,
        count: catNodes.length,
        cx: Number(clampedAnchor.x.toFixed(2)),
        cy: Number(clampedAnchor.y.toFixed(2)),
        labelX: Number(clampedAnchor.x.toFixed(2)),
        labelY: Number(labelY.toFixed(2)),
      });

      catNodes.forEach((node, nodeIdx) => {
        const subAngle = theta + (nodeIdx / Math.max(catNodes.length, 1)) * Math.PI * 2;
        const nx = clampedAnchor.x + Math.cos(subAngle) * subRadius;
        const ny = clampedAnchor.y + Math.sin(subAngle) * subRadius;
        const pt = clampPointToBounds(nx, ny, stage, padX, padY);
        rawPlacements.push({
          id: node.id,
          categoryId: cat.id,
          x: pt.x,
          y: pt.y,
          radius: nodeRadiusPx,
        });
      });
    });
  }

  const resolved = resolvePairwiseCollisions(rawPlacements, stage, {
    minGapPx: stage.width < 520 ? 20 : 28,
    padX,
    padY,
    centerExclusionRadius: centerExclusionRadius + 8,
    maxIterations: 32,
  });

  return {
    anchors,
    placements: resolved,
    nodeRadiusPx,
  };
}

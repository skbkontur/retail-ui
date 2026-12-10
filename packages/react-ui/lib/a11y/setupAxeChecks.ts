import { cleanup } from '@testing-library/react';
import type { TestContext } from 'vitest';
import { afterEach, expect } from 'vitest';

const DISABLED_RULES = {
  region: { enabled: false },
};

export interface A11yException {
  /** Почему нарушение допустимо. */
  reason: string;
  /** Правило axe. */
  rule: string;
  /** Регулярка по `node.html`. */
  html: RegExp;
}

export interface SetupAxeChecksOptions {
  exceptions?: A11yException[];
}

interface AxeRule {
  id: string;
  help: string;
  nodes: Array<{ html: string; failureSummary?: string }>;
}

function matchesException(rule: AxeRule, node: AxeRule['nodes'][number], exceptions: A11yException[]): boolean {
  return exceptions.some(({ rule: ruleId, html }) => ruleId === rule.id && html.test(node.html));
}

function formatViolation(rule: AxeRule, node: AxeRule['nodes'][number]): string {
  const [, ...issues] = (node.failureSummary ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return `  ${rule.id}: ${issues.length === 1 ? issues[0] : rule.help}`;
}

function collectViolations(violations: AxeRule[], exceptions: A11yException[]): string[] {
  return Array.from(
    new Set(
      violations.flatMap((rule) =>
        rule.nodes
          .filter((node) => !matchesException(rule, node, exceptions))
          .map((node) => formatViolation(rule, node)),
      ),
    ),
  );
}

export function setupAxeChecks({ exceptions = [] }: SetupAxeChecksOptions = {}): void {
  afterEach(async (ctx: TestContext) => {
    if (ctx.task.result?.state !== 'pass') {
      return;
    }

    let result;

    try {
      const { default: axe } = await import('axe-core');
      result = await axe.run(globalThis.document.body, {
        rules: DISABLED_RULES,
      });
    } catch (error) {
      cleanup();
      const reason = error instanceof Error ? error.message : String(error);

      throw new Error(`[a11y] axe could not analyze the DOM: ${reason}`);
    }

    const violations = collectViolations(result.violations, exceptions);

    if (!violations.length) {
      return;
    }

    cleanup();
    const message = [`a11y: ${ctx.task.name}`, ...violations].join('\n');
    const error = new Error(message);
    const file = (expect.getState().testPath ?? '').replace(/\\/g, '/');

    if (ctx.task.location) {
      error.stack = `Error: ${message}\n    at ${file}:${ctx.task.location.line}:${ctx.task.location.column}`;
    }

    throw error;
  });
}

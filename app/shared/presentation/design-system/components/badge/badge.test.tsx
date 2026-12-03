// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from './badge';
import type { FeedbackVariant } from '@shared/presentation/design-system/contracts/feedback-variant.type';

describe('Badge', (): void => {
  it('debe comunicar el estado mediante texto', (): void => {
    render(<Badge variant="success">Confirmada</Badge>);

    expect(screen.getByText('Confirmada')).toBeInTheDocument();
  });

  it.each([
    ['success', 'text-success'],
    ['warning', 'text-warning'],
    ['danger', 'text-danger'],
    ['info', 'text-info'],
  ] as const)('debe aplicar la variante %s', (variant: FeedbackVariant, expectedClass): void => {
    render(<Badge variant={variant}>Estado</Badge>);

    expect(screen.getByText('Estado')).toHaveClass(expectedClass);
  });
});

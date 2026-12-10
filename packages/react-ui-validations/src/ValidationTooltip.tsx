import type { TooltipProps } from '@skbkontur/react-ui/components/Tooltip/Tooltip';
import { mergeRefs } from '@skbkontur/react-ui/lib/mergeRefs';
import React from 'react';
import type { ReactInstance } from 'react';
import warning from 'warning';

import type { Nullable } from '../typings/Types.js';
import { getRootNode, Tooltip } from './ReactUiDetection.js';
import { getFullValidationsFlagsContext } from './utils/featureFlagsContext/FeatureFlagsHelpers.js';
import { ValidationsFeatureFlagsContext } from './utils/featureFlagsContext/ValidationsFeatureFlagsContext.js';
import { getFirstLineBaseline } from './utils/getFirstLineBaseline.js';
import { isStandardTooltipPosition } from './utils/tooltipPositions.js';
import { getWin } from './utils/utils.js';

export type TooltipExtendedPosition = NonNullable<TooltipProps['pos']>;

export type TooltipPosition =
  | 'top left'
  | 'top center'
  | 'top right'
  | 'bottom left'
  | 'bottom center'
  | 'bottom right'
  | 'left top'
  | 'left middle'
  | 'left bottom'
  | 'right top'
  | 'right middle'
  | 'right bottom';

/**
 * Side positions that align the first message line with the first caption line.
 * Top positions use the first option; bottom positions use the last.
 */
const BASELINE_ALIGNED_POSITIONS: readonly string[] = ['right top', 'left top', 'right bottom', 'left bottom'];

/** Marks the checkbox or radio indicator used to position the validation tooltip. */
const VALIDATION_TOOLTIP_ANCHOR_ATTRIBUTE = 'data-validation-tooltip-anchor';

export interface ValidationTooltipProps {
  children: React.ReactElement<any>;
  error: boolean;
  pos?: TooltipExtendedPosition;
  render?: () => React.ReactNode;
  'data-tid'?: string;
}

interface ValidationTooltipState {
  anchorElement: Nullable<HTMLElement>;
}

// TODO: Удалить получение ref для React < 19 в следующей мажорной версии вместе с поддержкой react-ui@5.
function getElementRef(element: React.ReactElement): React.Ref<unknown> {
  if (
    Number.parseInt(React.version, 10) >= 19 &&
    element.props &&
    typeof element.props === 'object' &&
    'ref' in element.props
  ) {
    return element.props.ref as React.Ref<unknown>;
  }
  return (element as any).ref;
}

export class ValidationTooltip extends React.Component<ValidationTooltipProps, ValidationTooltipState> {
  public static __KONTUR_REACT_UI__ = 'ValidationTooltip';
  public static displayName = 'ValidationTooltip';

  public state: ValidationTooltipState = {
    anchorElement: null,
  };

  private controlWrapper: Nullable<Element> = null;

  public componentDidUpdate() {
    // A custom control can replace its DOM root without changing the wrapper ref.
    this.updateAnchorElement();
  }

  public render(): React.JSX.Element {
    const { children, pos, error, render, ...rest } = this.props;

    return (
      <ValidationsFeatureFlagsContext.Consumer>
        {(flags) => {
          const featureFlags = getFullValidationsFlagsContext(flags);
          const { validationTooltipExtendedPositions } = featureFlags;

          if (pos && !isStandardTooltipPosition(pos) && !validationTooltipExtendedPositions) {
            warning(
              false,
              `Extended tooltip position '${pos}' requires validationTooltipExtendedPositions feature flag.`,
            );
          }

          const onlyChild = React.Children.only(children);
          const controlWrapper = React.cloneElement(onlyChild, {
            ref: mergeRefs(getElementRef(onlyChild) as React.Ref<ReactInstance>, this.setControlWrapper),
          });

          return (
            <>
              {controlWrapper}
              {this.state.anchorElement && (
                <Tooltip
                  useWrapper={false}
                  anchorElement={this.state.anchorElement}
                  getAnchorOffsetY={this.getAnchorOffsetY}
                  getPositionAnchor={this.getCheckboxOrRadioGroupAnchor}
                  pos={pos}
                  render={error ? render : undefined}
                  trigger={'hover&focus'}
                  {...rest}
                />
              )}
            </>
          );
        }}
      </ValidationsFeatureFlagsContext.Consumer>
    );
  }

  private setControlWrapper = (instance: Nullable<ReactInstance>) => {
    this.controlWrapper = getRootNode(instance);
    this.updateAnchorElement();
  };

  private updateAnchorElement = () => {
    const wrapper = this.controlWrapper;
    const anchorElement = wrapper?.firstElementChild ?? wrapper;
    // Live examples can render controls into another window's document.
    const HTMLElement = anchorElement && getWin(anchorElement)?.HTMLElement;
    // TODO: переехать на react-ui >=6
    // oxlint-disable-next-line iframe-safety/no-cross-realm-instanceof
    if (HTMLElement && anchorElement instanceof HTMLElement && anchorElement !== this.state.anchorElement) {
      this.setState({ anchorElement });
    }
  };

  /** Finds indicators for RadioGroup, a single Checkbox or a group of direct Checkbox children. */
  private getValidationAnchors(last: boolean): Element[] {
    const anchor = this.state.anchorElement;
    if (!anchor) {
      return [];
    }

    const isRadioGroup = anchor.getAttribute('role') === 'radiogroup';
    const kind = isRadioGroup ? 'radio' : 'checkbox';
    const markers = Array.from(anchor.querySelectorAll(`[${VALIDATION_TOOLTIP_ANCHOR_ATTRIBUTE}="${kind}"]`));

    if (markers.length && !isRadioGroup) {
      const labels = new Set<Element | null>(markers.map((marker) => marker.closest('label')));
      if (!labels.has(anchor) && Array.from(anchor.children).some((child) => !labels.has(child))) {
        return [];
      }
    }

    return last ? markers.reverse() : markers;
  }

  /** Uses the first visible control for top left and the last for bottom left, skipping elements without geometry. */
  private getCheckboxOrRadioGroupAnchor: TooltipProps['getPositionAnchor'] = (position) => {
    if (position !== 'top left' && position !== 'bottom left') {
      return;
    }

    for (const marker of this.getValidationAnchors(position === 'bottom left')) {
      if (
        marker.getBoundingClientRect().width > 0 &&
        getWin(marker)?.getComputedStyle(marker).visibility !== 'hidden'
      ) {
        return marker;
      }
    }
  };

  /**
   * Aligns validation tooltips for RadioGroup, Checkbox and custom checkbox groups.
   * For side top/bottom positions, aligns the first message line with the first
   * caption line of the first/last measurable option. Other cases keep default positioning.
   * Returns the popup top relative to the anchor, or undefined for default positioning.
   */
  private getAnchorOffsetY: TooltipProps['getAnchorOffsetY'] = (popupElement, position) => {
    const anchor = this.state.anchorElement;
    if (!anchor || !BASELINE_ALIGNED_POSITIONS.includes(position)) {
      return;
    }

    const popupRoot = popupElement.parentElement;
    if (!popupRoot) {
      return;
    }

    for (const marker of this.getValidationAnchors(position.endsWith('bottom'))) {
      const caption = marker.closest('label');
      if (!caption) {
        continue;
      }
      const anchorBaseline = getFirstLineBaseline(caption);
      if (anchorBaseline === undefined) {
        continue;
      }
      const popupBaseline = getFirstLineBaseline(popupElement);
      if (popupBaseline === undefined) {
        return;
      }
      const captionOffset = anchorBaseline - anchor.getBoundingClientRect().top;
      const messageOffset = popupBaseline - popupRoot.getBoundingClientRect().top;
      return captionOffset - messageOffset;
    }
  };
}

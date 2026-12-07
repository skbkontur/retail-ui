import cx from 'classnames';
import React, { forwardRef } from 'react';

import { CommonWrapper, type CommonProps, type CommonWrapperRestProps } from '../../reactUiCompat/CommonWrapper.js';
import { TableDataTids } from './TableDataTids.js';
import { toCssLength } from './TableHelpers.js';

import styles from './Table.module.css';

export interface TableHeaderProps extends CommonProps, React.HTMLAttributes<HTMLTableSectionElement> {
  sticky?: boolean;
  /** Отступ сверху при `sticky`: число в px или CSS-длина. */
  offset?: number | string;
}

export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ children, sticky, offset, className, ...rest }, ref) => {
    return (
      <CommonWrapper {...rest}>
        {(wrapperRest: CommonWrapperRestProps<TableHeaderProps>) => (
          <thead
            {...wrapperRest}
            ref={ref}
            style={{ '--table-sticky-offset': toCssLength(offset) } as React.CSSProperties}
            className={cx(styles.TableHeader, className, {
              [styles.StickyTableHeader]: sticky,
            })}
            data-tid={TableDataTids.header}
          >
            {children}
          </thead>
        )}
      </CommonWrapper>
    );
  },
);
TableHeader.displayName = 'TableHeader';

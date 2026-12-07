import cx from 'classnames';
import React, { forwardRef } from 'react';

import { CommonWrapper, type CommonWrapperRestProps } from '../../../reactUiCompat/CommonWrapper.js';
import { Table } from '../Table.js';
import { TableDataTids } from '../TableDataTids.js';
import type { IAppliedFiltersProps } from './FilterResultCell.js';
import { TableFilterResultCell } from './FilterResultCell.js';

import tableStyles from '../Table.module.css';

export interface TableFilterResultRowProps extends IAppliedFiltersProps {
  /** Пустые ячейки перед результатами фильтрации. */
  emptyCellsBefore?: number;
  /** Пустые ячейки после результатов фильтрации. Работает вместе с `colSpan`. */
  emptyCellsAfter?: number;
}

const renderEmptyCells = (count: number) =>
  Array.from({ length: count }, (_, i) => <Table.Cell key={i} noBottomBorder />);

export const TableFilterResultRow = forwardRef<HTMLTableRowElement, TableFilterResultRowProps>(
  ({ children, colSpan, emptyCellsBefore = 0, emptyCellsAfter = 0, ...rest }, ref) => {
    return (
      <CommonWrapper {...rest}>
        {(wrapperRest: CommonWrapperRestProps<TableFilterResultRowProps>) => (
          <Table.Row
            ref={ref}
            className={cx(tableStyles.TableRow, tableStyles.FilterResultRow)}
            data-tid={TableDataTids.filterResultRow}
          >
            {renderEmptyCells(emptyCellsBefore)}
            <TableFilterResultCell colSpan={colSpan} {...wrapperRest} />
            {renderEmptyCells(emptyCellsAfter)}
          </Table.Row>
        )}
      </CommonWrapper>
    );
  },
);
TableFilterResultRow.displayName = 'TableFilterResultRow';

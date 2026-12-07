import React from 'react';

import { Table } from '../src/components/Table/Table';
import { initialData } from './data';

export default {
  title: 'Table/Sticky Offset',
};

const rows = initialData.slice(0, 12);
const panel: React.CSSProperties = { position: 'sticky', zIndex: 3, height: 40, background: '#ddd' };

export const HeaderOffset = () => (
  <div ref={(el) => el?.scrollTo(0, 200)} style={{ width: 640, height: 240, overflow: 'auto' }}>
    <div style={{ ...panel, top: 0 }}>Шапка страницы</div>
    <Table size="small">
      <Table.Header sticky offset={40}>
        <Table.Row>
          <Table.HeaderCell>Клиент</Table.HeaderCell>
          <Table.HeaderCell>Регион</Table.HeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={row.id}>
            <Table.Cell>{row.client}</Table.Cell>
            <Table.Cell>{row.region}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  </div>
);

export const FooterOffset = () => (
  <div style={{ width: 640, height: 240, overflow: 'auto' }}>
    <Table size="small">
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={row.id}>
            <Table.Cell>{row.client}</Table.Cell>
            <Table.Cell>{row.region}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
      <Table.Footer sticky offset="40px">
        <Table.Row>
          <Table.Cell>Итого</Table.Cell>
          <Table.Cell>{rows.length} клиентов</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table>
    <div style={{ ...panel, bottom: 0 }}>Панель действий</div>
  </div>
);

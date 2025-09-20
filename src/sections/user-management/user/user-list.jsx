import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Card, Stack, Table, Button, TableRow, TableCell,
  TableBody,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

const TABLE_HEAD = [
  { id: 'srno', label: 'Sr.No.' },
  { id: 'fullname', label: 'Full Name' },
  { id: 'mobileno', label: 'Mobile Number' },
  { id: 'email', label: 'Email' },
];

const USER_DATA = [
  { id: 1, fullname: 'John Doe', mobileno: '9876543210', email: 'john@example.com' },
  { id: 2, fullname: 'Jane Smith', mobileno: '9123456780', email: 'jane@example.com' },
  { id: 3, fullname: 'Rahul Kumar', mobileno: '9988776655', email: 'rahul@example.com' },
];

export default function UserTable() {
  const navigate = useNavigate();
  const table = useTable({ defaultRowsPerPage: 5 });
  const [data] = useState(USER_DATA);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="User List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Users' },
          { name: 'List' },
        ]}
      />

      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<Iconify icon="eva:plus-fill" />}
          onClick={() => navigate(paths.dashboard.useradd)}
        >
          Add User
        </Button>
      </Stack>

      <Card sx={{ p: 2 }}>
        <Scrollbar>
          <Table>
            <TableHeadCustom headLabel={TABLE_HEAD} />
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={TABLE_HEAD.length} align="center">
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                data
                  .slice(
                    table.page * table.rowsPerPage,
                    table.page * table.rowsPerPage + table.rowsPerPage
                  )
                  .map((row, index) => (
                    <UserTableRow
                      key={row.id}
                      row={row}
                      index={index + 1 + table.page * table.rowsPerPage}
                    />
                  ))
              )}
            </TableBody>
          </Table>
        </Scrollbar>

        <TablePaginationCustom
          page={table.page}
          count={data.length}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>
    </DashboardContent>
  );
}

function UserTableRow({ row, index }) {
  return (
    <TableRow hover>
      <TableCell>{index}</TableCell>
      <TableCell>{row.fullname}</TableCell>
      <TableCell>{row.mobileno}</TableCell>
      <TableCell>{row.email}</TableCell>
    </TableRow>
  );
}

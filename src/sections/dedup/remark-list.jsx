import React, { useState, useEffect, useCallback } from 'react';

import {
  Card, Stack, Table, TableRow, MenuItem, MenuList, TableCell,
  TextField, TableBody, IconButton, CircularProgress
} from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

const TABLE_HEAD = [
  { id: 'srno', label: 'Sr.No.' },
  { id: 'loan_id', label: 'Loan Id' },
  { id: 'loan_account_number', label: 'Loan Account' },
  { id: 'unique_id', label: 'Unique ID' },
  { id: 'remark', label: 'Remark' },
];

export default function DedupRemarkList() {
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  const table = useTable({ defaultRowsPerPage: 5 });
  const popover = usePopover();

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearchText(searchText), 500);
    return () => clearTimeout(handler);
  }, [searchText]);

  const fetchData = useCallback(async (page = 1, pageSize = 5) => {
    setIsLoading(true);
    try {
      const res = await axiosInstance.get(endpoints.dedup.GetallRemarks, {
        params: { page, page_size: pageSize },
      });
      setData(res.data.results || []);
      setTotalCount(res.data.count || 0);
      setError(null);
    } catch (err) {
      setError('Failed to load data');
      setData([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchSearch = useCallback(async (search) => {
    if (!search) {
      await fetchData(table.page + 1, table.rowsPerPage); // just await, no return
      return; // optional, just to exit function
    }

    setIsLoading(true);
    try {
      const res = await axiosInstance.get(endpoints.dedup.GetallRemarks, {
        params: { search }, // only search param
      });

      setData(res.data.results || []);
      setTotalCount(res.data.count || 0);
      setError(null);
    } catch (err) {
      setError('Failed to load data');
      setData([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [fetchData, table.page, table.rowsPerPage]);

  useEffect(() => {
    if (debouncedSearchText) {
      fetchSearch(debouncedSearchText);
    } else {
      fetchData(table.page + 1, table.rowsPerPage);
    }
  }, [debouncedSearchText, fetchSearch, fetchData, table.page, table.rowsPerPage]);

  // Render table content
  let tableContent;

  if (isLoading) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          <Stack direction="row" justifyContent="center" alignItems="center" spacing={2} sx={{ py: 3 }}>
            <CircularProgress size={24} />
            <span>Loading...</span>
          </Stack>
        </TableCell>
      </TableRow>
    );
  } else if (error) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          {error}
        </TableCell>
      </TableRow>
    );
  } else if (data.length === 0) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          No remarks found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = data.map((row, index) => (
      <DedupTableRow
        key={row.id || `${row.loan_id}-${index}`}
        row={row}
        index={index + 1 + (debouncedSearchText ? 0 : table.page * table.rowsPerPage)}
      />
    ));
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Remark Logs"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Remark' },
          { name: 'Logs' },
        ]}
      />

      <Card sx={{ mt: 3, p: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="Search"
            variant="outlined"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by Loan Id, Account Number"
          />
          <IconButton onClick={popover.onOpen}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </Stack>

        <CustomPopover
          open={popover.open}
          anchorEl={popover.anchorEl}
          onClose={popover.onClose}
          slotProps={{ arrow: { placement: 'right-top' } }}
        >
          <MenuList>
            <MenuItem>
              <Iconify icon="solar:import-bold" />
              Download
            </MenuItem>
          </MenuList>
        </CustomPopover>

        <Scrollbar>
          <Table>
            <TableHeadCustom headLabel={TABLE_HEAD} />
            <TableBody>{tableContent}</TableBody>
          </Table>
        </Scrollbar>

        {/* Hide pagination if searching */}
        {!debouncedSearchText && (
          <TablePaginationCustom
            page={table.page}
            count={totalCount}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        )}
      </Card>
    </DashboardContent>
  );
}

function DedupTableRow({ row, index }) {
  return (
    <TableRow hover>
      <TableCell>{index}</TableCell>
      <TableCell>{row.loan_id}</TableCell>
      <TableCell>{row.loan_account}</TableCell>
      <TableCell>{row.unique_id}</TableCell>
      <TableCell>{row.remark_text}</TableCell>
    </TableRow>
  );
}

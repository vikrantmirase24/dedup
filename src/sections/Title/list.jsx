import { useNavigate } from 'react-router-dom';
import React, { useRef, useState, useEffect, useCallback } from 'react';

import {
  Card,
  Stack,
  Alert,
  Table,
  Button,
  TableRow,
  MenuList,
  MenuItem,
  TableCell,
  TextField,
  TableBody,
  IconButton,
  CircularProgress,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { TableHeadCustom, TablePaginationCustom } from 'src/components/table';

const TABLE_HEAD = [
  { id: 'srno', label: 'Sr.No.' },
  { id: 'remark_id', label: 'Remark ID' },
  { id: 'remark_text', label: 'Remark' },
  { id: 'actions', label: 'Actions', align: 'right' },
];

export default function TitleList() {
  const [data, setData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalCount, setTotalCount] = useState(0);

  const navigate = useNavigate();
  const popover = usePopover();
  const [selectedRow, setSelectedRow] = useState(null);

  const searchTimeout = useRef(null);

  const fetchRemarks = useCallback(async (search = '', pageNumber = 0, pageSize = rowsPerPage) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: pageNumber + 1, page_size: pageSize };
      if (search) params.search = search; 

      const response = await axiosInstance.get(endpoints.dedup.masterreamark, { params });
      console.log('Fetched remarks:', response.data);
      setData(response.data?.data || []);
      setTotalCount(response.data?.count || 0);
    } catch (err) {
      setError('Failed to load remarks.');
      setData([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [rowsPerPage]); // rowsPerPage is a dependency

  // Initial fetch
  useEffect(() => {
    fetchRemarks();
  }, [fetchRemarks]);

  // Handle search input
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchText(value);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(() => {
      setPage(0); // reset page
      fetchRemarks(value, 0, rowsPerPage); // pass current rowsPerPage
    }, 500);
  };

  // Handle page change
  const handleChangePage = (_, newPage) => {
    setPage(newPage);
    fetchRemarks(searchText, newPage, rowsPerPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (e) => {
    const newSize = parseInt(e.target.value, 10);
    setRowsPerPage(newSize);
    setPage(0);
    fetchRemarks(searchText, 0, newSize);
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Remark List"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Remarks' },
          { name: 'List' },
        ]}
      />

      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button variant="contained" onClick={() => navigate(paths.dashboard.titleadd)}>
          Add Remark
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <TextField
            label="Search"
            variant="outlined"
            value={searchText}
            onChange={handleSearchChange }
            placeholder="Search by Remark or Status"
            sx={{ flex: 2 }}
          />
        </Stack>

        <Scrollbar>
          <Table>
            <TableHeadCustom headLabel={TABLE_HEAD} />
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={TABLE_HEAD.length} align="center">
                    <Stack direction="row" justifyContent="center" alignItems="center" spacing={2} sx={{ py: 3 }}>
                      <CircularProgress size={24} />
                      Loading...
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={TABLE_HEAD.length} align="center">
                    No remarks found
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, idx) => (
                  <TableRow hover key={row.id}>
                    <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.remark_text}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        onClick={(e) => {
                          popover.onOpen(e);
                          setSelectedRow(row);
                        }}
                      >
                        <Iconify icon="eva:more-vertical-fill" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Scrollbar>

        <TablePaginationCustom
          page={page}
          count={totalCount}
          rowsPerPage={rowsPerPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>

      <CustomPopover open={popover.open} anchorEl={popover.anchorEl} onClose={popover.onClose}>
        <MenuList>
          <MenuItem
            onClick={() => {
              popover.onClose();
              navigate(paths.dashboard.titleedit(selectedRow?.id));
            }}
          >
            <Iconify icon="solar:pen-bold" sx={{ mr: 1 }} />
            Edit
          </MenuItem>
        </MenuList>
      </CustomPopover>
    </DashboardContent>
  );
}

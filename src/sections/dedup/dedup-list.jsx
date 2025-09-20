import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect, useCallback } from 'react';

import Button from '@mui/material/Button';
import {
  Card,
  Stack,
  Alert,
  Table,
  TableRow,
  MenuItem,
  MenuList,
  TableCell,
  TextField,
  TableBody,
  IconButton,
  InputAdornment,
  CircularProgress,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

const TABLE_HEAD = [
  { id: 'srno', label: 'Sr.No.' },
  { id: 'uniqid', label: 'Unique ID' },
  { id: 'method', label: 'Method' },
  { id: 'requestData', label: 'Request Data' },
  { id: 'endpoint', label: 'Endpoint' },
  { id: 'response_status', label: 'Status' },
];

export default function DedupList() {
  const [searchText, setSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const table = useTable({ defaultRowsPerPage: 25 });
  const navigate = useNavigate();
  const popover = usePopover();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [uniqueId, setUniqueId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = useCallback(
    async ({ signal } = {}) => {
      setIsLoading(true);
      try {
        const params = {
          page: table.page + 1,
          page_size: table.rowsPerPage,
        };

        if (fromDate && toDate) {
          params.from_date = fromDate;
          params.to_date = toDate;
        } else {
          // ignore partial selection (only fromDate or only toDate)
          delete params.from_date;
          delete params.to_date;
        }

        if (uniqueId.trim()) {
          params.search = uniqueId.trim();
        } else if (searchText.trim()) {
          params.search = searchText.trim();
        }

        const res = await axiosInstance.get(endpoints.dedup.deduplist, {
          params,
          signal,
        });
        setData(res.data?.results || []);
        setTotalCount(res.data?.count || 0);
        setError(null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError('Failed to load data');
        setData([]);
        setTotalCount(0);
      } finally {
        setIsLoading(false);
      }
    },
    [table.page, table.rowsPerPage, fromDate, toDate, searchText, uniqueId]
  );

  useEffect(() => {
    const controller = new AbortController();
    const debouncedFetch = debounce((args) => fetchData(args), 300);

    // ✅ Only trigger fetch if no date is selected OR both are selected
    if ((!fromDate && !toDate) || (fromDate && toDate)) {
      debouncedFetch({ signal: controller.signal });
    }

    return () => controller.abort();
  }, [fetchData, uniqueId, searchText, fromDate, toDate]);

  const downloadDedupLogs = async () => {
    try {
      let url = endpoints.dedup.downloadAll;
      const params = new URLSearchParams();

      if ((fromDate && !toDate) || (!fromDate && toDate)) {
        setErrorMsg('Please select both From Date and To Date');
        setTimeout(() => setErrorMsg(''), 3000);
        return;
      }

      if (uniqueId.trim()) {
        params.append('unique_id', uniqueId.trim());
      } else if (fromDate && toDate) {
        params.append('from_date', fromDate);
        params.append('to_date', toDate);
      } else {
        setErrorMsg('Provide either Unique ID or both dates');
        setTimeout(() => setErrorMsg(''), 3000);
        return;
      }

      const queryString = params.toString();
      if (queryString) url += `?${queryString}`;

      const response = await axiosInstance.get(url);
      const apiData = response.data?.data || [];

      if (!apiData.length) {
        setErrorMsg('No data found for the selected filters.');
        setTimeout(() => setErrorMsg(''), 3000);
        return;
      }

      const exportData = apiData.map((row, i) => ({
        'Sr.No.': i + 1,
        'Unique ID': row.uniqid,
        'Method': row.method,
        'Request Data': JSON.stringify(row.request_data),
        'Endpoint': row.endpoint,
        'Status': row.response_status,
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'DedupLogs');

      const fileName =
        fromDate && toDate
          ? `dedup_logs_${fromDate}_to_${toDate}.xlsx`
          : uniqueId.trim()
            ? `dedup_logs_${uniqueId.trim()}.xlsx`
            : 'dedup_logs_all.xlsx';

      XLSX.writeFile(workbook, fileName);
      setSuccessMsg('File downloaded successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      popover.onClose();
    } catch (err) {
      setErrorMsg('Download failed. Please try again.');
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  let tableContent;
  if (isLoading) {
    tableContent = (
      <TableRow>
        <TableCell colSpan={TABLE_HEAD.length} align="center">
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            spacing={2}
            sx={{ py: 3 }}
          >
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
          No logs found
        </TableCell>
      </TableRow>
    );
  } else {
    tableContent = data.map((row, index) => (
      <DedupTableRow
        key={row.id}
        row={row}
        index={index + 1 + table.page * table.rowsPerPage}
      />
    ));
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Dedup Logs"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Dedup' },
          { name: 'Logs' },
        ]}
      />

      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<Iconify icon="eva:plus-fill" />}
          onClick={() => navigate(paths.dashboard.dedupadd)}
        >
          Dedup
        </Button>
      </Stack>

      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}
      {successMsg && <Alert severity="success">{successMsg}</Alert>}

      <Card sx={{ p: 2, mt: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <TextField
            label="From Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            sx={{ flex: 1 }}
          />
          <TextField
            label="To Date"
            type="date"
            InputLabelProps={{ shrink: true }}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            sx={{ flex: 1 }}
          />
          <TextField
            label="Search By Unique ID"
            value={uniqueId}
            onChange={(e) => setUniqueId(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setUniqueId(uniqueId.trim());
              }
            }}
            sx={{ flex: 1 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Iconify icon="eva:search-fill" />
                </InputAdornment>
              ),
            }}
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
            <MenuItem onClick={downloadDedupLogs}>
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

        <TablePaginationCustom
          page={table.page}
          count={totalCount}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>
    </DashboardContent>
  );
}

function DedupTableRow({ row, index }) {
  return (
    <TableRow hover>
      <TableCell>{index}</TableCell>
      <TableCell>{row.uniqid}</TableCell>
      <TableCell>{row.method}</TableCell>
      <TableCell>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
          {JSON.stringify(row.request_data, null, 2)}
        </pre>
      </TableCell>
      <TableCell>{row.endpoint}</TableCell>
      <TableCell>{row.response_status}</TableCell>
    </TableRow>
  );
}

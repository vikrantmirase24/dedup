import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import {
    Box, Card, Table, Alert, Button, Dialog, Select, TableRow, MenuItem, TableHead, TableCell,
    TableBody, Typography, InputLabel, DialogTitle, FormControl, DialogContent, DialogActions,
    CircularProgress,
} from '@mui/material';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export default function ResponseTable() {
    const location = useLocation();
    const navigate = useNavigate();
    const { pincode, address, rows, uniqueId } = location.state || {};
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [remark, setRemark] = useState('');
    const [remarkError, setRemarkError] = useState('');
    const [selectedRow, setSelectedRow] = useState(null);
    const [expandedRows, setExpandedRows] = useState({});
    const [remarkOptions, setRemarkOptions] = useState([]);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [tableData, setTableData] = useState([]);
    const [submittedRemarks, setSubmittedRemarks] = useState([]);
    const [submittedRows, setSubmittedRows] = useState([]);

    useEffect(() => {
        if (Array.isArray(rows)) {
            setTableData(rows);
        } else if (rows && Array.isArray(rows.data)) {
            setTableData(rows.data);
        } else {
            setTableData([]);
        }
        setLoading(false);
    }, [location, rows]);

    useEffect(() => {
        const fetchRemarks = async () => {
            try {
                const response = await axiosInstance.get(endpoints.dedup.masterreamark);
                const remarks = response.data?.data || [];
                setRemarkOptions(remarks);
            } catch (error) {
                console.error('Failed to fetch remarks:', error);
            }
        };
        fetchRemarks();
    }, []);
    const handleOpen = (row) => {
        setSelectedRow(row);
        setRemark('');
        setRemarkError('');
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
        setRemark('');
        setRemarkError('');
        setSelectedRow(null);
    };
    const handleRemarkSubmit = async () => {
        if (!remark) {
            setRemarkError('Please select a remark');
            return;
        }
        try {
            const payload = {
                loan_account: selectedRow?.loan_account,
                loan_id: selectedRow?.loan_id || selectedRow?.id,
                remark,
                unique_id: uniqueId, // ✅ still send the global one
            };

            await axiosInstance.post(endpoints.dedup.DedupLoanAccount, payload);

            setSuccessMsg('Remark submitted successfully');

            // ✅ mark this row as submitted
            setSubmittedRows((prev) => [...prev, selectedRow?.loan_id || selectedRow?.id]);

            setTimeout(() => setSuccessMsg(''), 3000);
            handleClose();
        } catch (err) {
            setErrorMsg('Failed to submit remark');
            setTimeout(() => setErrorMsg(''), 3000);
        }
    };

    const toggleRowExpand = (index) => {
        setExpandedRows((prev) => ({
            ...prev,
            [index]: !prev[index],
        }));
    };

    return (
        <DashboardContent>
            <CustomBreadcrumbs
                heading="Dedup Response"
                links={[
                    { name: 'Dashboard', href: '/' },
                    { name: 'Dedup', href: '/dashboard/dedup/list' },
                    { name: 'Response' },
                ]}
            />
            {successMsg && <Alert severity="success">{successMsg}</Alert>}
            {errorMsg && <Alert severity="error">{errorMsg}</Alert>}
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
                    <CircularProgress />
                </Box>
            ) : Array.isArray(tableData) && tableData.length > 0 ? (
                <Card sx={{ mt: 4, p: 3 }}>
                    <Box sx={{ overflowX: 'auto' }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell />
                                    <TableCell>Loan Account</TableCell>
                                    <TableCell>Customer Name</TableCell>
                                    <TableCell>Address</TableCell>
                                    <TableCell>Mobile</TableCell>
                                    <TableCell>%</TableCell>
                                    <TableCell>Remark</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {tableData.map((row, index) => (
                                    <React.Fragment key={`${row.loan_id}-${index}`}>
                                        <TableRow>
                                            <TableCell>
                                                <Button onClick={() => toggleRowExpand(index)} size="small">
                                                    {expandedRows[index] ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                                                </Button>
                                            </TableCell>
                                            <TableCell>{row.loan_account || '-'}</TableCell>
                                            <TableCell>{row.customer_name || '-'}</TableCell>
                                            <TableCell>{row.customer_address || '-'}</TableCell>
                                            <TableCell>{row.mobile_no || '-'}</TableCell>
                                            <TableCell>
                                                {row.match_percentage ? (
                                                    <Box
                                                        component="span"
                                                        sx={{
                                                            px: 1.5,
                                                            py: 0.5,
                                                            borderRadius: '12px',
                                                            bgcolor: 'success.light',
                                                            color: 'success.dark',
                                                            fontWeight: 500,
                                                            fontSize: '0.875rem',
                                                        }}
                                                    >
                                                        {row.match_percentage}%
                                                    </Box>
                                                ) : (
                                                    '-'
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={() => handleOpen(row)}
                                                    disabled={submittedRows.includes(row.loan_id || row.id)} // ✅ only disable this row
                                                >
                                                    {submittedRows.includes(row.loan_id || row.id) ? 'Remark Submitted' : 'Remark'}
                                                </Button>

                                            </TableCell>
                                        </TableRow>
                                        {/* expanded row... */}
                                    </React.Fragment>
                                ))}
                            </TableBody>

                        </Table>
                    </Box>
                    <Button
                        sx={{ mt: 2 }}
                        variant="outlined"
                        onClick={() => navigate('/dashboard/dedup/add')}
                    >
                        Back
                    </Button>
                    {/* Remark Modal */}
                    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                        <DialogTitle>Add Remark</DialogTitle>
                        <DialogContent sx={{ minHeight: 180, minWidth: 400 }}>
                            {selectedRow && (
                                <Typography variant="subtitle1" gutterBottom>
                                    Loan Account: <strong>{selectedRow.loan_account || '-'}</strong>
                                </Typography>
                            )}
                            <FormControl fullWidth margin="dense">
                                <InputLabel id="remark-select-label">Remark</InputLabel>
                                <Select
                                    labelId="remark-select-label"
                                    value={remark}
                                    label="Remark"
                                    onChange={(e) => {
                                        setRemark(e.target.value);
                                        setRemarkError(e.target.value ? '' : 'Please select a remark');
                                    }}
                                    error={!!remarkError}
                                >
                                    {remarkOptions.map((option) => (
                                        <MenuItem key={option.id} value={option.id}>
                                            {option.remark_text}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {remarkError && (
                                    <Typography color="error" variant="caption">
                                        {remarkError}
                                    </Typography>
                                )}
                            </FormControl>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose}>Cancel</Button>
                            <Button onClick={handleRemarkSubmit} variant="contained" disabled={!remark}>
                                Submit
                            </Button>
                        </DialogActions>
                    </Dialog>
                </Card>
            ) : (
                <Alert severity="warning">No data found. Please try again.</Alert>
            )}
        </DashboardContent>
    );
}
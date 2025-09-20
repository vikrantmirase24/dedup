import React, { useState } from 'react';

import {
    Card, Stack, Alert, Button, TextField, Typography 
} from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export default function AddRemark() {
    const [remark, setRemark] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const handleSubmit = async () => {
        setSuccessMsg('');
        setErrorMsg('');
        if (!remark.trim()) {
            setErrorMsg('Remark cannot be empty.');
            return;
        }
        try {
            await axiosInstance.post(endpoints.dedup.masterreamark, { remark_text: remark });

            setSuccessMsg('Remark added successfully!');
            setTimeout(() => {
                setSuccessMsg('');
            }, 3000);
            setRemark('');
        } catch (error) {
            setErrorMsg('Failed to add remark. Please try again.');
        }
    };

    return (
        <DashboardContent>
            <CustomBreadcrumbs
                heading="Add Remark"
                links={[
                    { name: 'Dashboard', href: paths.dashboard.root },
                    { name: 'Remarks', href: '/remarks' },
                    { name: 'Add' },
                ]}
            />

            {errorMsg && <Alert severity="error">{errorMsg}</Alert>}
            {successMsg && <Alert severity="success">{successMsg}</Alert>}

            <Card sx={{ p: 3, mt: 3 }}>
                <Stack spacing={3}>
                    <Typography variant="h6">Remark Master</Typography>
                    <TextField
                        label="Remark"
                        variant="outlined"
                        value={remark}
                        onChange={(e) => setRemark(e.target.value)}
                        fullWidth
                    />
                    <Stack direction="row" justifyContent="flex-end">
                        <Button variant="contained" onClick={handleSubmit}>
                            Submit
                        </Button>
                    </Stack>
                </Stack>
            </Card>
        </DashboardContent>
    );
}

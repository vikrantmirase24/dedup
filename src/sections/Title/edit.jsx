import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import {
  Card, Stack, Alert, Button, TextField, Typography
} from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export default function EditRemark() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchRemark = async () => {
      try {
        const response = await axiosInstance.get(endpoints.dedup.masterremarkDetail(id));
        console.log(response.data);
        setRemark(response.data?.data?.remark_text || '');
      } catch (err) {
        setErrorMsg('Failed to fetch remark details.');
        setTimeout(() => {setErrorMsg(null);}, 2000);
      } finally {
        setLoading(false);
      }
    };

    fetchRemark();
  }, [id]);

  const handleUpdate = async () => {
    setSuccessMsg('');
    setErrorMsg('');
    if (!remark.trim()) {
      setErrorMsg('Remark cannot be empty.');
      return;
    }
    try {
      await axiosInstance.patch(endpoints.dedup.masterremarkDetail(id), {
        remark_text: remark,
      });

      setSuccessMsg('Remark updated successfully!');
      setTimeout(() => {
        navigate(paths.dashboard.titlelist);
      }, 2000);
    } catch (err) {
      setErrorMsg('Failed to update remark. Please try again.');
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit Remark"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Remarks', href: '/dashboard/title-list' },
          { name: 'Edit' },
        ]}
      />

      {errorMsg && <Alert severity="error">{errorMsg}</Alert>}
      {successMsg && <Alert severity="success">{successMsg}</Alert>}

      <Card sx={{ p: 3, mt: 3 }}>
        <Stack spacing={3}>
          <Typography variant="h6">Edit Remark</Typography>
          <TextField
            label="Remark"
            variant="outlined"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            fullWidth
            disabled={loading}
          />

          <Stack direction="row" justifyContent="flex-end">
            <Button variant="contained" onClick={handleUpdate} disabled={loading}>
              Update
            </Button>
          </Stack>
        </Stack>
      </Card>
    </DashboardContent>
  );
}

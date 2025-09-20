import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Card, Stack, Alert, Button, TextField, CircularProgress } from '@mui/material';

import { paths } from 'src/routes/paths';

import axiosInstance, { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

export default function DedupAdd() {
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [uniqueId, setUniqueId] = useState(''); 
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePincodeChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!uniqueId.trim()) {
      setErrorMsg("Unique ID is required.");
      setTimeout(() => setErrorMsg(''), 3000);
      return; 
    }
    setLoading(true);
    try {
      const sessionKey = import.meta.env.VITE_SESSION_KEY;
      const payload = {
        zipcode: pincode,
        address,
        unique_id: uniqueId.trim(), 
      };
      const res = await axiosInstance.post(
        endpoints.dedup.DedupAdd,
        payload,
        { headers: { 'Session-Key': sessionKey } }
      );
      const dedupList = res.data?.data || [];
      navigate(paths.dashboard.dedupresponse, {
        state: {
          pincode,
          address,
          uniqueId,
          rows: dedupList,
        },
      });
    } catch (error) {
      setErrorMsg(error?.response?.data?.message || 'Data Not Found');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Add Dedup"
        links={[
          { name: 'Dashboard', href: '/' },
          { name: 'Dedup', href: '/dedup' },
          { name: 'Add' },
        ]}
      />

      {!!errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      <Card sx={{ mt: 4, p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Pincode"
                value={pincode}
                onChange={handlePincodeChange}
                inputProps={{ maxLength: 6 }}
                required
                fullWidth
                error={pincode.length > 0 && pincode.length < 6}
                helperText={pincode.length > 0 && pincode.length < 6 ? 'Pincode must be exactly 6 digits' : ''}
              />

              {/* ✅ Unique ID field */}
              <TextField
                label="Unique ID"
                value={uniqueId}
                onChange={(e) => setUniqueId(e.target.value)}
                fullWidth
              />
            </Stack>

            <TextField
              label="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              fullWidth
              multiline
              minRows={2}
            />

            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button
                type="submit"
                variant="contained"
                disabled={loading || pincode.length !== 6 || !address}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Submit'}
              </Button>
            </Stack>
          </Stack>
        </form>
      </Card>
    </DashboardContent>
  );
}

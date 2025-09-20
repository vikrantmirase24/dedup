import { z } from 'zod';
import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Card,
  Grid,
  Stack,
  Button,
  MenuItem,
  TextField
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

const UserSchema = z.object({
  fullname: z.string().min(1, 'Full Name is required'),
  mobileno: z
    .string()
    .min(10, 'Mobile number must be 10 digits')
    .max(10, 'Mobile number must be 10 digits')
    .regex(/^[0-9]+$/, 'Only numbers are allowed'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role_id: z.string().min(1, 'Role ID is required'),
});

export default function UserAdd() {
  const { register, handleSubmit, reset, setValue, control, formState: { errors } } = useForm({
    resolver: zodResolver(UserSchema),
    defaultValues: {
      fullname: '',
      mobileno: '',
      email: '',
      password: '',
      role_id: '',
    },
  });

  const roles = [
    { id: 1, name: 'Admin' },
    { id: 2, name: 'Manager' },
    { id: 3, name: 'User' }
  ];

  const onSubmit = (data) => {
    console.log('✅ User Added:', data);
    reset();
  };

  const handleMobileChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // remove non-digits
    setValue('mobileno', value.slice(0, 10), { shouldValidate: true });
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Add User"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Users', href: paths.dashboard.userlist },
          { name: 'Add User' },
        ]}
      />

      <Card sx={{ p: 3, mt: 4 }}>
        <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
          <Stack spacing={3}>
            {/* Full Name + Mobile Number in one row */}
            <Stack direction="row" spacing={2}>
              <TextField
                label="Full Name"
                {...register('fullname')}
                fullWidth
                autoComplete="off"
                error={!!errors.fullname}
                helperText={errors.fullname?.message}
              />

              <TextField
                label="Mobile Number"
                {...register('mobileno')}
                fullWidth
                inputProps={{ maxLength: 10, inputMode: 'numeric', pattern: '[0-9]*' }}
                onChange={handleMobileChange}
                error={!!errors.mobileno}
                helperText={errors.mobileno?.message}
              />
            </Stack>

            {/* Email */}
            <Stack direction="row" spacing={2}>
              <TextField
                label="Email"
                type="email"
                {...register('email')}
                fullWidth
                autoComplete="new-password"
                error={!!errors.email}
                helperText={errors.email?.message}
              />
              <TextField
                label="Password"
                type="password"
                {...register('password')}
                fullWidth
                autoComplete="new-password"
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            </Stack>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="role_id"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      select
                      label="Role"
                      fullWidth
                      {...field}
                      error={!!errors.role_id}
                      helperText={errors.role_id?.message}
                    >
                      {/* <MenuItem value="">Select Role</MenuItem> */}
                      {roles.map((role) => (
                        <MenuItem key={role.id} value={role.id}>
                          {role.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
            </Grid>

            {/* Buttons */}
            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button variant="outlined" onClick={() => reset()}>
                Reset
              </Button>
              <Button type="submit" variant="contained">
                Save User
              </Button>
            </Stack>
          </Stack>

        </form>
      </Card>
    </DashboardContent>
  );
}

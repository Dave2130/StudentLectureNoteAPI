import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    Container,
    Tabs,
    Tab,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
    CircularProgress,
    Alert
} from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';
import BackupIcon from '@mui/icons-material/Backup';
import RestoreIcon from '@mui/icons-material/Restore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { infrastructureService } from '../../../../services/api';
import ErrorMessage from '../../../../shared/ui/components/ErrorMessage';
import { extractErrorMessage } from '../../../../shared/utils/errorUtils';

const AdminSettings = () => {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [backupLoading, setBackupLoading] = useState(false);
    const [latestBackup, setLatestBackup] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await infrastructureService.getLatestBackup();
            setLatestBackup(data.path);
        } catch (err) {
            // It might 404 if no backups exist, that's fine.
            if (err.response && err.response.status !== 404) {
                // Try to ignore 404 quietly, but log others
                console.error("Backup check failed", err);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        setError('');
        setSuccess('');
    };

    const handleBackup = async () => {
        setBackupLoading(true);
        setError('');
        setSuccess('');
        try {
            await infrastructureService.triggerBackup();
            setSuccess('Database backup initiated successfully.');
            // Reload latest backup path
            setTimeout(loadData, 1000);
        } catch (err) {
            setError(extractErrorMessage(err, 'Failed to initiate backup'));
        } finally {
            setBackupLoading(false);
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={800} gutterBottom>
                    System Settings
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Manage global application configuration and infrastructure.
                </Typography>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
                <Tabs value={activeTab} onChange={handleTabChange} aria-label="admin settings tabs" textColor="secondary" indicatorColor="secondary">
                    <Tab label="Infrastructure" icon={<StorageIcon />} iconPosition="start" />
                </Tabs>
            </Box>

            <ErrorMessage message={error} type="error" onDismiss={() => setError('')} />
            <ErrorMessage message={success} type="success" onDismiss={() => setSuccess('')} />

            {/* TAB 0: INFRASTRUCTURE */}
            {activeTab === 0 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={8}>
                        <Card variant="outlined" sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 4 }}>
                                <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <BackupIcon color="action" /> Database Backup
                                </Typography>
                                <Typography variant="body2" color="text.secondary" paragraph>
                                    Create a full snapshot of the database. Backups are stored locally on the server.
                                </Typography>

                                <Box sx={{ mt: 3, p: 3, bgcolor: 'background.default', borderRadius: 2, border: '1px dashed', borderColor: 'divider' }}>
                                    <Grid container alignItems="center" spacing={2}>
                                        <Grid item xs>
                                            <Typography variant="subtitle2" fontWeight={600}>
                                                Manual Backup
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Initiate an immediate backup of the SQL database.
                                            </Typography>
                                        </Grid>
                                        <Grid item>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                startIcon={backupLoading ? <CircularProgress size={20} color="inherit" /> : <CloudUploadIcon />}
                                                onClick={handleBackup}
                                                disabled={backupLoading}
                                            >
                                                {backupLoading ? 'Backing up...' : 'Create Backup'}
                                            </Button>
                                        </Grid>
                                    </Grid>
                                </Box>

                                <Box sx={{ mt: 4 }}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Latest Diagnostic
                                    </Typography>
                                    <List dense>
                                        <ListItem>
                                            <ListItemIcon>
                                                {latestBackup ? <CheckCircleIcon color="success" /> : <RestoreIcon color="action" />}
                                            </ListItemIcon>
                                            <ListItemText
                                                primary="Last Successful Backup"
                                                secondary={latestBackup ? `Path: ${latestBackup}` : "No backups reported."}
                                                secondaryTypographyProps={{
                                                    component: 'div',
                                                    sx: { wordBreak: 'break-all', fontFamily: 'monospace', mt: 0.5 }
                                                }}
                                            />
                                        </ListItem>
                                    </List>
                                </Box>

                                <Divider sx={{ my: 3 }} />

                                <Alert severity="info">
                                    <strong>Best Practice:</strong> Daily backups are recommended for data integrity.
                                    Ensure the server infrastructure has sufficient disk space in the configured backup directory.
                                </Alert>

                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}
        </Container>
    );
};

export default AdminSettings;

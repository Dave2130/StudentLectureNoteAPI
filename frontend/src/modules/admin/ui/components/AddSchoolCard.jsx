import {
    Card,
    CardContent,
    Typography,
    Box,
    TextField,
    Button,
    CircularProgress
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useState } from 'react';

const AddSchoolCard = ({ onAdd, isSubmitting }) => {
    const [name, setName] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        // Pass a callback to clear the form on success
        const success = await onAdd(name);
        if (success) {
            setName('');
            setIsFocused(false);
        }
    };

    return (
        <Card
            elevation={0}
            sx={{
                height: '100%',
                border: '2px dashed',
                borderColor: isFocused ? 'primary.main' : 'divider',
                bgcolor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'action.hover'
                }
            }}
        >
            <CardContent sx={{ width: '100%', textAlign: 'center' }}>
                {!isFocused ? (
                    <Box
                        onClick={() => setIsFocused(true)}
                        sx={{
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            py: 2
                        }}
                    >
                        <AddIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                        <Typography variant="h6" color="text.secondary">Add New School</Typography>
                    </Box>
                ) : (
                    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                        <TextField
                            autoFocus
                            fullWidth
                            size="small"
                            placeholder="School Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isSubmitting}
                            sx={{ mb: 2 }}
                        />
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                            <Button
                                size="small"
                                variant="contained"
                                type="submit"
                                disabled={!name.trim() || isSubmitting}
                                startIcon={isSubmitting ? <CircularProgress size={16} /> : <AddIcon />}
                            >
                                Add
                            </Button>
                            <Button
                                size="small"
                                variant="outlined"
                                onClick={() => {
                                    setIsFocused(false);
                                    setName('');
                                }}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                        </Box>
                    </Box>
                )}
            </CardContent>
        </Card>
    );
};

export default AddSchoolCard;

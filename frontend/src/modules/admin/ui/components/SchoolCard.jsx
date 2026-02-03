import {
    Card,
    CardActionArea,
    CardContent,
    Typography,
    IconButton,
    Menu,
    MenuItem,
    ListItemIcon,
    Box,
    useTheme
} from '@mui/material';
import { useState } from 'react';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';

const SchoolCard = ({ school, isSelected, onSelect, onEdit, onDelete }) => {
    const theme = useTheme();
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    const handleMenuClick = (event) => {
        event.stopPropagation();
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleEdit = (event) => {
        event.stopPropagation();
        handleMenuClose();
        onEdit(school);
    };

    const handleDelete = (event) => {
        event.stopPropagation();
        handleMenuClose();
        onDelete(school);
    };

    return (
        <Card
            elevation={isSelected ? 4 : 1}
            sx={{
                height: '100%',
                border: isSelected ? `2px solid ${theme.palette.primary.main}` : '1px solid transparent',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4]
                }
            }}
        >
            <CardActionArea
                onClick={() => onSelect(school)}
                sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
            >
                <CardContent sx={{ position: 'relative', pt: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Box
                            sx={{
                                p: 1.5,
                                borderRadius: 2,
                                bgcolor: isSelected ? 'primary.main' : 'primary.light',
                                color: isSelected ? 'primary.contrastText' : 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mr: 2
                            }}
                        >
                            <SchoolIcon fontSize="medium" />
                        </Box>
                        <Box sx={{ flexGrow: 1, overflow: 'hidden', pr: 3 }}>
                            <Typography variant="h6" noWrap title={school.name} fontWeight={600}>
                                {school.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Click to manage courses
                            </Typography>
                        </Box>
                    </Box>

                    <IconButton
                        size="small"
                        onClick={handleMenuClick}
                        sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            opacity: 0.6,
                            '&:hover': { opacity: 1 }
                        }}
                    >
                        <MoreVertIcon fontSize="small" />
                    </IconButton>
                </CardContent>
            </CardActionArea>

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleMenuClose}
                onClick={(e) => e.stopPropagation()}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
                <MenuItem onClick={handleEdit}>
                    <ListItemIcon>
                        <EditIcon fontSize="small" />
                    </ListItemIcon>
                    Edit School
                </MenuItem>
                <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
                    <ListItemIcon>
                        <DeleteIcon fontSize="small" color="error" />
                    </ListItemIcon>
                    Delete School
                </MenuItem>
            </Menu>
        </Card>
    );
};

export default SchoolCard;

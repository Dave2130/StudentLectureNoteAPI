import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    Popover,
    Box,
    Typography,
    List,
    ListItem,
    ListItemText,
    ListItemAvatar,
    Avatar,
    Divider,
    Button,
    IconButton,
    CircularProgress,
    Tooltip,
    Badge,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import ArticleIcon from '@mui/icons-material/Article';
import CampaignIcon from '@mui/icons-material/Campaign';
import { notificationService, documentService } from '../../../services/api';
import { formatDistanceToNow } from 'date-fns';

const NotificationPopover = () => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const { user } = useAuth();
    const navigate = useNavigate();

    // Details Dialog State
    const [detailOpen, setDetailOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [details, setDetails] = useState(null);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
        loadNotifications();
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'notification-popover' : undefined;

    const loadNotifications = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const data = await notificationService.getAll();
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Failed to load notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user) return;

        // Initial count check
        const fetchCount = async () => {
            try {
                const data = await notificationService.getAll();
                setUnreadCount(data.filter(n => !n.isRead).length);
            } catch (error) { }
        };
        fetchCount();

        // Poll every 60 seconds for new notifications
        const interval = setInterval(fetchCount, 60000);
        return () => clearInterval(interval);
    }, [user]);

    const handleMarkAsRead = async (notificationId) => {
        try {
            await notificationService.markAsRead(notificationId);
            setNotifications(prev =>
                prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const handleNotificationClick = async (notification) => {
        // 1. Mark as read immediately if not already
        if (!notification.isRead) {
            handleMarkAsRead(notification.id);
        }

        // 2. Open details dialog and fetch data
        setSelectedNotification(notification);
        setDetailOpen(true);
        setDetailLoading(true);
        setDetails(null);

        try {
            if (notification.relatedEntityType === 'Announcement' || notification.type === 'Announcement') {
                const data = await announcementService.getById(notification.relatedEntityId);
                setDetails(data);
            } else if (notification.relatedEntityType === 'Document' || notification.type === 'NoteUpload' || notification.type === 'NoteUpdate') {
                // For documents, we don't have a direct "getDetail" but we can show the message
                // and provide a download button. If we had a documentService.getById, we'd use it.
                setDetails({ type: 'Document', id: notification.relatedEntityId });
            }
        } catch (error) {
            console.error('Failed to fetch notification details:', error);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleDownloadDetail = async (docId) => {
        try {
            const blob = await documentService.download(docId);
            const url = window.URL.createObjectURL(new Blob([blob]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `document_${docId}`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            setDetailOpen(false);
            handleClose();
        } catch (error) {
            console.error('Download failed:', error);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'NoteUpload':
            case 'NoteUpdate':
                return <ArticleIcon />;
            case 'Announcement':
                return <CampaignIcon />;
            default:
                return <NotificationsIcon />;
        }
    };

    return (
        <>
            <IconButton color="inherit" onClick={handleClick}>
                <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: { width: 360, maxHeight: 480, overflow: 'hidden', mt: 1.5, borderRadius: 2 }
                }}
            >
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" fontWeight={700}>Notifications</Typography>
                    {unreadCount > 0 && (
                        <Tooltip title="Mark all as read">
                            <IconButton size="small" color="primary" onClick={handleMarkAllAsRead}>
                                <DoneAllIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                </Box>

                <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                    {loading && notifications.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <CircularProgress size={24} />
                        </Box>
                    ) : notifications.length > 0 ? (
                        <List sx={{ p: 0 }}>
                            {notifications.map((notification) => (
                                <ListItem
                                    key={notification.id}
                                    alignItems="flex-start"
                                    sx={{
                                        bgcolor: notification.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.05)',
                                        '&:hover': { bgcolor: 'action.hover' },
                                        transition: 'background-color 0.2s',
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => handleNotificationClick(notification)}
                                    secondaryAction={
                                        !notification.isRead && (
                                            <IconButton edge="end" size="small" onClick={() => handleMarkAsRead(notification.id)}>
                                                <MarkEmailReadIcon fontSize="inherit" />
                                            </IconButton>
                                        )
                                    }
                                >
                                    <ListItemAvatar>
                                        <Avatar sx={{ bgcolor: notification.isRead ? 'grey.300' : 'primary.main', width: 32, height: 32 }}>
                                            {getIcon(notification.type)}
                                        </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={
                                            <Typography variant="body2" fontWeight={notification.isRead ? 400 : 700}>
                                                {notification.message}
                                            </Typography>
                                        }
                                        secondary={
                                            <Typography variant="caption" color="text.secondary">
                                                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                            </Typography>
                                        }
                                    />
                                    {!notification.isRead && (
                                        <FiberManualRecordIcon
                                            sx={{ fontSize: 10, color: 'primary.main', ml: 1, mt: 1.5 }}
                                        />
                                    )}
                                </ListItem>
                            ))}
                        </List>
                    ) : (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">No notifications yet</Typography>
                        </Box>
                    )}
                </Box>

                <Box sx={{ p: 1, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
                    <Button fullWidth size="small" onClick={handleClose}>
                        Close
                    </Button>
                </Box>
            </Popover>

            {/* Notification Detail Dialog */}
            <Dialog
                open={detailOpen}
                onClose={() => setDetailOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 3 }
                }}
            >
                <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
                    {selectedNotification?.type === 'Announcement' ? 'Announcement Details' : 'Notification Details'}
                </DialogTitle>
                <DialogContent dividers>
                    {detailLoading ? (
                        <Box sx={{ py: 4, textAlign: 'center' }}>
                            <CircularProgress size={32} />
                        </Box>
                    ) : details ? (
                        <Box>
                            {selectedNotification?.type === 'Announcement' ? (
                                <>
                                    <Typography variant="h6" color="primary" sx={{ mb: 2, fontWeight: 700 }}>
                                        {details.title}
                                    </Typography>
                                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', color: 'text.primary' }}>
                                        {details.content}
                                    </Typography>
                                    <Box sx={{ mt: 3, display: 'flex', gap: 1, alignItems: 'center' }}>
                                        <Typography variant="caption" color="text.secondary">
                                            Posted by: {details.authorName || details.postedByName || 'Admin'}
                                        </Typography>
                                        <Divider orientation="vertical" flexItem sx={{ height: 12 }} />
                                        <Typography variant="caption" color="text.secondary">
                                            {formatDistanceToNow(new Date(details.createdAt), { addSuffix: true })}
                                        </Typography>
                                    </Box>
                                </>
                            ) : details.type === 'Document' ? (
                                <Box sx={{ py: 2, textAlign: 'center' }}>
                                    <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.light', color: 'primary.main', mx: 'auto', mb: 2 }}>
                                        <ArticleIcon sx={{ fontSize: 32 }} />
                                    </Avatar>
                                    <Typography variant="h6" gutterBottom fontWeight={700}>
                                        New Document Available
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                        {selectedNotification.message}
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        fullWidth
                                        onClick={() => handleDownloadDetail(details.id)}
                                        sx={{ borderRadius: 2 }}
                                    >
                                        Download Document
                                    </Button>
                                </Box>
                            ) : (
                                <Typography variant="body1">{selectedNotification.message}</Typography>
                            )}
                        </Box>
                    ) : (
                        <Typography variant="body1">{selectedNotification?.message}</Typography>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={() => setDetailOpen(false)} color="inherit">Close</Button>
                    {selectedNotification?.type === 'Announcement' && (
                        <Button variant="contained" onClick={() => { setDetailOpen(false); navigate('/dashboard'); handleClose(); }}>
                            View on Dashboard
                        </Button>
                    )}
                </DialogActions>
            </Dialog>
        </>
    );
};

export default NotificationPopover;

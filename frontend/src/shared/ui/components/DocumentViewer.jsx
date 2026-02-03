import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Typography,
    Button,
    IconButton,
    CircularProgress,
    Chip,
    Stack,
    Paper,
    Divider
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import ArticleIcon from '@mui/icons-material/Article';
import ImageIcon from '@mui/icons-material/Image';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

import { documentService } from '../../../services/api';

/**
 * DocumentViewer - A reusable modal component for previewing documents
 * 
 * Supports:
 * - PDF files (inline viewer)
 * - Images (PNG, JPG, GIF, WEBP)
 * - Other files (download prompt)
 * 
 * @param {Object} document - The document object with id, title, fileName, etc.
 * @param {boolean} open - Whether the dialog is open
 * @param {function} onClose - Callback to close the dialog
 */
const DocumentViewer = ({ document, open, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [blobUrl, setBlobUrl] = useState(null);
    const [fullscreen, setFullscreen] = useState(false);

    // Determine file type from extension
    const getFileType = (fileName) => {
        if (!fileName) return 'unknown';
        const ext = fileName.split('.').pop()?.toLowerCase();

        if (['pdf'].includes(ext)) return 'pdf';
        if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) return 'image';
        if (['doc', 'docx'].includes(ext)) return 'word';
        if (['xls', 'xlsx'].includes(ext)) return 'excel';
        if (['ppt', 'pptx'].includes(ext)) return 'powerpoint';
        if (['txt', 'md', 'csv'].includes(ext)) return 'text';
        return 'unknown';
    };

    const getFileIcon = (fileType) => {
        switch (fileType) {
            case 'pdf':
                return <PictureAsPdfIcon sx={{ fontSize: 64, color: 'error.main' }} />;
            case 'image':
                return <ImageIcon sx={{ fontSize: 64, color: 'success.main' }} />;
            case 'word':
            case 'text':
                return <ArticleIcon sx={{ fontSize: 64, color: 'info.main' }} />;
            default:
                return <InsertDriveFileIcon sx={{ fontSize: 64, color: 'grey.500' }} />;
        }
    };

    const fileType = document ? getFileType(document.fileName) : 'unknown';
    const canPreview = ['pdf', 'image'].includes(fileType);

    // Load document for preview
    useEffect(() => {
        if (open && document && canPreview) {
            loadDocument();
        }

        return () => {
            // Cleanup blob URL on unmount or close
            if (blobUrl) {
                URL.revokeObjectURL(blobUrl);
            }
        };
    }, [open, document?.id]);

    const loadDocument = async () => {
        try {
            setLoading(true);
            setError('');
            const blob = await documentService.download(document.id);
            const url = URL.createObjectURL(blob);
            setBlobUrl(url);
        } catch (err) {
            setError('Failed to load document preview');
            console.error('Document preview failed:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        try {
            const blob = await documentService.download(document.id);
            const url = URL.createObjectURL(blob);
            const link = window.document.createElement('a');
            link.href = url;
            link.setAttribute('download', document.fileName || 'download');
            window.document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Download failed:', err);
        }
    };

    const handleClose = () => {
        setFullscreen(false);
        if (blobUrl) {
            URL.revokeObjectURL(blobUrl);
            setBlobUrl(null);
        }
        onClose();
    };

    if (!document) return null;

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth={fullscreen ? false : 'lg'}
            fullWidth
            fullScreen={fullscreen}
            PaperProps={{
                sx: {
                    borderRadius: fullscreen ? 0 : 4,
                    minHeight: fullscreen ? '100vh' : '70vh'
                }
            }}
        >
            {/* Header */}
            <DialogTitle sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Stack direction="row" alignItems="center" spacing={2} sx={{ flex: 1, minWidth: 0 }}>
                    {getFileIcon(fileType)}
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="h6" fontWeight={700} noWrap>
                            {document.title}
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                {document.fileName}
                            </Typography>
                            {document.noteType && (
                                <Chip label={document.noteType} size="small" color="primary" />
                            )}
                        </Stack>
                    </Box>
                </Stack>
                <Stack direction="row" spacing={1}>
                    <IconButton onClick={() => setFullscreen(!fullscreen)} size="small">
                        {fullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                    </IconButton>
                    <IconButton onClick={handleClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <Divider />

            {/* Document Info Bar */}
            <Box sx={{ px: 3, py: 1.5, bgcolor: 'grey.50', display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                {document.schoolName && (
                    <Typography variant="body2">
                        <strong>School:</strong> {document.schoolName}
                    </Typography>
                )}
                {document.courseName && (
                    <Typography variant="body2">
                        <strong>Course:</strong> {document.courseName}
                    </Typography>
                )}
                {document.academicYear && (
                    <Typography variant="body2">
                        <strong>Year:</strong> {document.academicYear}
                    </Typography>
                )}
                {document.semester && (
                    <Typography variant="body2">
                        <strong>Semester:</strong> {document.semester}
                    </Typography>
                )}
                {document.uploadedByName && (
                    <Typography variant="body2">
                        <strong>Uploaded by:</strong> {document.uploadedByName}
                    </Typography>
                )}
                {document.uploadedAt && (
                    <Typography variant="body2">
                        <strong>Date:</strong> {new Date(document.uploadedAt).toLocaleDateString()}
                    </Typography>
                )}
            </Box>

            <Divider />

            {/* Content Area */}
            <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', flex: 1 }}>
                {loading ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 2 }}>
                        <CircularProgress size={48} />
                        <Typography color="text.secondary">Loading preview...</Typography>
                    </Box>
                ) : error ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: 2 }}>
                        <Typography color="error">{error}</Typography>
                        <Button variant="outlined" onClick={loadDocument}>Retry</Button>
                    </Box>
                ) : canPreview && blobUrl ? (
                    // Render preview based on file type
                    fileType === 'pdf' ? (
                        <Box sx={{ flex: 1, width: '100%', height: '100%' }}>
                            <iframe
                                src={blobUrl}
                                title={document.title}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    border: 'none',
                                    minHeight: fullscreen ? 'calc(100vh - 200px)' : '500px'
                                }}
                            />
                        </Box>
                    ) : fileType === 'image' ? (
                        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3, bgcolor: 'grey.100' }}>
                            <img
                                src={blobUrl}
                                alt={document.title}
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: fullscreen ? 'calc(100vh - 250px)' : '500px',
                                    objectFit: 'contain',
                                    borderRadius: 8,
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                                }}
                            />
                        </Box>
                    ) : null
                ) : (
                    // Fallback for unsupported file types
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, p: 4 }}>
                        {getFileIcon(fileType)}
                        <Typography variant="h6" color="text.secondary" textAlign="center">
                            Preview not available for this file type
                        </Typography>
                        <Typography variant="body2" color="text.secondary" textAlign="center">
                            Download the file to view it in an appropriate application.
                        </Typography>
                        <Button
                            variant="contained"
                            size="large"
                            startIcon={<DownloadIcon />}
                            onClick={handleDownload}
                            sx={{ borderRadius: 2, px: 4 }}
                        >
                            Download {document.fileName?.split('.').pop()?.toUpperCase()}
                        </Button>
                    </Box>
                )}
            </DialogContent>

            {/* Footer */}
            <Divider />
            <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                    File type: {document.fileName?.split('.').pop()?.toUpperCase() || 'Unknown'}
                </Typography>
                <Stack direction="row" spacing={2}>
                    <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={handleDownload}
                        sx={{ borderRadius: 2 }}
                    >
                        Download
                    </Button>
                    <Button variant="contained" onClick={handleClose} sx={{ borderRadius: 2 }}>
                        Close
                    </Button>
                </Stack>
            </DialogActions>
        </Dialog>
    );
};

export default DocumentViewer;

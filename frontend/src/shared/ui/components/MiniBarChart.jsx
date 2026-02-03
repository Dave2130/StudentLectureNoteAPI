import { Box, alpha } from '@mui/material';

const MiniBarChart = ({ color, data = [4, 7, 3, 8, 5, 9, 6] }) => (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: 32 }}>
        {data.map((v, i) => (
            <Box
                key={i}
                sx={{
                    width: 5,
                    height: `${(v / 10) * 100}%`,
                    bgcolor: alpha(color, 0.3 + (i / data.length) * 0.7),
                    borderRadius: 0.5
                }}
            />
        ))}
    </Box>
);

export default MiniBarChart;

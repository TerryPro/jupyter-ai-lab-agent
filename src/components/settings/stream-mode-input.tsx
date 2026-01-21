import React, { useState, useEffect } from 'react';
import { Box, Button, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import Save from '@mui/icons-material/Save';
import { AiService } from '../../handler';
import { useStackingAlert } from '../mui-extras/stacking-alert';

type StreamMode = 'messages' | 'updates';

const STREAM_MODE_OPTIONS = [
  { value: 'messages', label: 'Messages (实时流式)', description: '实时流式返回每个token，适合需要立即反馈的场景' },
  { value: 'updates', label: 'Updates (批量处理)', description: '按节点完成批量返回结果，更容易控制和调试' }
] as const;

export function StreamModeInput(): JSX.Element {
  const [currentMode, setCurrentMode] = useState<StreamMode>('messages');
  const [updating, setUpdating] = useState(false);
  const alert = useStackingAlert();

  useEffect(() => {
    // 获取当前配置
    AiService.getConfig()
      .then((config: AiService.DescribeConfigResponse) => {
        setCurrentMode(config.stream_mode as StreamMode);
      })
      .catch((error: any) => {
        console.error('Failed to load stream mode config:', error);
      });
  }, []);

  const handleUpdateStreamMode = async () => {
    setUpdating(true);
    try {
      await AiService.updateConfig({
        stream_mode: currentMode
      });

      alert.show('success', `流模式已更新为: ${STREAM_MODE_OPTIONS.find(opt => opt.value === currentMode)?.label}`);
    } catch (error) {
      console.error('Failed to update stream mode:', error);
      const msg = error instanceof Error ? error.message : '未知错误';
      alert.show('error', `更新流模式失败: ${msg}`);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <FormControl fullWidth>
        <InputLabel id="stream-mode-label">流模式</InputLabel>
        <Select
          labelId="stream-mode-label"
          value={currentMode}
          label="流模式"
          onChange={(e) => setCurrentMode(e.target.value as StreamMode)}
        >
          {STREAM_MODE_OPTIONS.map(option => (
            <MenuItem key={option.value} value={option.value}>
              <Box>
                <Box sx={{ fontWeight: 'bold' }}>{option.label}</Box>
                <Box sx={{ fontSize: '0.875rem', color: 'text.secondary', mt: 0.5 }}>
                  {option.description}
                </Box>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Button
        variant="contained"
        onClick={handleUpdateStreamMode}
        disabled={updating}
        startIcon={<Save />}
        sx={{ alignSelf: 'center' }}
      >
        {updating ? '更新中...' : '更新流模式'}
      </Button>

      {alert.jsx}
    </Box>
  );
}

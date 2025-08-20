import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { usePredictiveLoading } from '../hooks/usePredictiveLoading';

interface ClickPoint {
  x: number;
  y: number;
  intensity: number;
  timestamp: number;
}

interface HeatMapProps {
  pageId?: string;
  width?: number;
  height?: number;
  showRealTime?: boolean;
}

const HeatMapContainer = styled.div`
  position: relative;
  border-radius: 0.75rem;
  overflow: hidden;
  border: 1px solid rgba(226, 232, 240, 0.5);
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
`;

const HeatMapCanvas = styled.canvas`
  display: block;
  cursor: crosshair;
`;

const HeatMapOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  border-radius: 0.75rem;
`;

const HeatMapControls = styled.div`
  position: absolute;
  top: 1rem;
  right: 1rem;
  display: flex;
  gap: 0.5rem;
  z-index: 10;
`;

const ControlButton = styled.button<{ active?: boolean }>`
  padding: 0.5rem 0.75rem;
  background: ${props => props.active ? '#667eea' : 'rgba(255, 255, 255, 0.9)'};
  color: ${props => props.active ? 'white' : '#334155'};
  border: 1px solid rgba(226, 232, 240, 0.5);
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  backdrop-filter: blur(10px);
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;

const HeatMapInfo = styled.div`
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  backdrop-filter: blur(10px);
`;

const Legend = styled.div`
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.95);
  padding: 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(226, 232, 240, 0.5);
  backdrop-filter: blur(10px);
`;

const LegendTitle = styled.div`
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #1e293b;
`;

const LegendGradient = styled.div`
  width: 100px;
  height: 16px;
  background: linear-gradient(to right, 
    rgba(59, 130, 246, 0.1) 0%, 
    rgba(59, 130, 246, 0.4) 25%, 
    rgba(245, 158, 11, 0.6) 50%, 
    rgba(239, 68, 68, 0.8) 75%, 
    rgba(239, 68, 68, 1) 100%
  );
  border-radius: 2px;
`;

const LegendLabels = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.6rem;
  color: #64748b;
  margin-top: 0.25rem;
`;

const HeatMapVisualization: React.FC<HeatMapProps> = ({ 
  pageId, 
  width = 800, 
  height = 600, 
  showRealTime = true 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [clickPoints, setClickPoints] = useState<ClickPoint[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [totalClicks, setTotalClicks] = useState(0);
  const [intensity, setIntensity] = useState(0.7);
  const { getHeatMapData } = usePredictiveLoading();

  useEffect(() => {
    if (pageId) {
      const heatMapData = getHeatMapData(pageId);
      if (heatMapData) {
        setClickPoints(heatMapData.clickPoints);
        setTotalClicks(heatMapData.clickPoints.length);
      }
    }
  }, [pageId, getHeatMapData]);

  useEffect(() => {
    if (showRealTime && isRecording) {
      const handleClick = (event: MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          
          if (x >= 0 && x <= width && y >= 0 && y <= height) {
            const newPoint: ClickPoint = {
              x,
              y,
              intensity: 1,
              timestamp: Date.now()
            };
            
            setClickPoints(prev => [...prev, newPoint]);
            setTotalClicks(prev => prev + 1);
          }
        }
      };

      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [isRecording, showRealTime, width, height]);

  useEffect(() => {
    drawHeatMap();
  }, [clickPoints, intensity]);

  const drawHeatMap = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    // Create heat map points
    clickPoints.forEach(point => {
      const gradient = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, 40);
      
      // Color based on intensity and age
      const age = Date.now() - point.timestamp;
      const ageFactor = Math.max(0.3, 1 - (age / (7 * 24 * 60 * 60 * 1000))); // Fade over 7 days
      const alpha = point.intensity * intensity * ageFactor * 0.6;
      
      // Heat colors: blue (cool) -> yellow -> red (hot)
      if (point.intensity < 0.3) {
        gradient.addColorStop(0, `rgba(59, 130, 246, ${alpha})`);
        gradient.addColorStop(1, `rgba(59, 130, 246, 0)`);
      } else if (point.intensity < 0.7) {
        gradient.addColorStop(0, `rgba(245, 158, 11, ${alpha})`);
        gradient.addColorStop(1, `rgba(245, 158, 11, 0)`);
      } else {
        gradient.addColorStop(0, `rgba(239, 68, 68, ${alpha})`);
        gradient.addColorStop(1, `rgba(239, 68, 68, 0)`);
      }

      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = gradient;
      ctx.fillRect(point.x - 40, point.y - 40, 80, 80);
      ctx.globalCompositeOperation = 'source-over';
    });

    // Add grid lines for reference
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = 0; y <= height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const clearHeatMap = () => {
    setClickPoints([]);
    setTotalClicks(0);
  };

  const generateSampleData = () => {
    const samplePoints: ClickPoint[] = [];
    const hotspots = [
      { x: width * 0.2, y: height * 0.3, intensity: 0.9 },
      { x: width * 0.7, y: height * 0.2, intensity: 0.8 },
      { x: width * 0.5, y: height * 0.6, intensity: 0.6 },
      { x: width * 0.8, y: height * 0.8, intensity: 0.4 },
    ];

    hotspots.forEach(hotspot => {
      const numPoints = Math.floor(Math.random() * 15) + 5;
      for (let i = 0; i < numPoints; i++) {
        samplePoints.push({
          x: hotspot.x + (Math.random() - 0.5) * 100,
          y: hotspot.y + (Math.random() - 0.5) * 100,
          intensity: hotspot.intensity + (Math.random() - 0.5) * 0.2,
          timestamp: Date.now() - Math.random() * 86400000 * 7 // Last 7 days
        });
      }
    });

    setClickPoints(samplePoints);
    setTotalClicks(samplePoints.length);
  };

  return (
    <HeatMapContainer>
      <HeatMapCanvas
        ref={canvasRef}
        width={width}
        height={height}
      />
      
      <HeatMapOverlay />
      
      <HeatMapControls>
        <ControlButton
          active={isRecording}
          onClick={() => setIsRecording(!isRecording)}
        >
          {isRecording ? '⏹️ Stop' : '⏺️ Record'}
        </ControlButton>
        <ControlButton onClick={generateSampleData}>
          📊 Sample Data
        </ControlButton>
        <ControlButton onClick={clearHeatMap}>
          🗑️ Clear
        </ControlButton>
      </HeatMapControls>

      <HeatMapInfo>
        <div style={{ marginBottom: '0.25rem' }}>
          <strong>{totalClicks}</strong> total clicks
        </div>
        <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
          Page: {pageId || 'current'}
        </div>
      </HeatMapInfo>

      <Legend>
        <LegendTitle>Click Intensity</LegendTitle>
        <LegendGradient />
        <LegendLabels>
          <span>Low</span>
          <span>High</span>
        </LegendLabels>
      </Legend>
    </HeatMapContainer>
  );
};

export default HeatMapVisualization;

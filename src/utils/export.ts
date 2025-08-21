import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { TripPlan } from '@/types';

export const exportToPDF = async (tripPlan: TripPlan) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  
  let yPosition = margin;

  // Title
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text(tripPlan.title, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  // Description
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  const descriptionLines = pdf.splitTextToSize(tripPlan.description, contentWidth);
  pdf.text(descriptionLines, margin, yPosition);
  yPosition += descriptionLines.length * 7 + 10;

  // Trip Info
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Trip Information', margin, yPosition);
  yPosition += 10;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Travel Style: ${tripPlan.travelStyle.name}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Travel Mode: ${tripPlan.travelMode.name}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Total Duration: ${Math.floor(tripPlan.totalDuration / 60)}h ${tripPlan.totalDuration % 60}m`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Total Distance: ${tripPlan.totalDistance.toFixed(1)} km`, margin, yPosition);
  yPosition += 15;

  // Itinerary
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Itinerary', margin, yPosition);
  yPosition += 10;

  tripPlan.stops.forEach((stop, index) => {
    // Check if we need a new page
    if (yPosition > pageHeight - 60) {
      pdf.addPage();
      yPosition = margin;
    }

    // Stop number and name
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${index + 1}. ${stop.location.name}`, margin, yPosition);
    yPosition += 7;

    // Address
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(stop.location.address, margin + 5, yPosition);
    yPosition += 7;

    // Duration
    pdf.text(`Duration: ${Math.floor(stop.duration / 60)}h ${stop.duration % 60}m`, margin + 5, yPosition);
    yPosition += 7;

    // Travel tips
    if (stop.travelTips) {
      pdf.setFontSize(9);
      pdf.setTextColor(0, 0, 255);
      const tipLines = pdf.splitTextToSize(`💡 ${stop.travelTips}`, contentWidth - 10);
      pdf.text(tipLines, margin + 5, yPosition);
      yPosition += tipLines.length * 5;
      pdf.setTextColor(0, 0, 0);
    }

    // Parking spots (for car travel)
    if (tripPlan.travelMode.id === 'with-car' && stop.parkingSpots && stop.parkingSpots.length > 0) {
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.text('🚗 Nearby Parking:', margin + 5, yPosition);
      yPosition += 5;

      pdf.setFont('helvetica', 'normal');
      stop.parkingSpots.slice(0, 2).forEach(spot => {
        const parkingText = `• ${spot.name} (${spot.distance}m) - ${spot.price}`;
        pdf.text(parkingText, margin + 10, yPosition);
        yPosition += 5;
      });
    }

    // Transit options (for public transport)
    if (tripPlan.travelMode.id === 'without-car' && stop.transitOptions && stop.transitOptions.length > 0) {
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.text('🚌 Transit Options:', margin + 5, yPosition);
      yPosition += 5;

      pdf.setFont('helvetica', 'normal');
      stop.transitOptions.slice(0, 2).forEach(option => {
        const transitText = `• ${option.name} (${option.duration}min) - ${option.price}`;
        pdf.text(transitText, margin + 10, yPosition);
        yPosition += 5;
      });
    }

    yPosition += 10;
  });

  // Save the PDF
  pdf.save(`${tripPlan.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_itinerary.pdf`);
};

export const exportToHTML = (tripPlan: TripPlan) => {
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDistance = (meters: number) => {
    return meters >= 1000 ? `${(meters / 1000).toFixed(1)}km` : `${meters}m`;
  };

  const getTransportIcon = (type: string) => {
    switch (type) {
      case 'bus': return '🚌';
      case 'train': return '🚆';
      case 'boat': return '🚢';
      case 'taxi': return '🚕';
      default: return '🚌';
    }
  };

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${tripPlan.title} - Itinerary</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #e5e7eb;
        }
        .title {
            font-size: 2.5em;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 10px;
        }
        .description {
            color: #6b7280;
            font-size: 1.1em;
            margin-bottom: 20px;
        }
        .trip-info {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-bottom: 30px;
        }
        .info-item {
            text-align: center;
        }
        .info-label {
            font-size: 0.9em;
            color: #6b7280;
            margin-bottom: 5px;
        }
        .info-value {
            font-weight: bold;
            color: #1f2937;
        }
        .stop {
            margin-bottom: 30px;
            padding: 20px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            background: #fafafa;
        }
        .stop-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 15px;
        }
        .stop-number {
            background: #3b82f6;
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            margin-right: 15px;
        }
        .stop-info {
            flex: 1;
        }
        .stop-name {
            font-size: 1.3em;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 5px;
        }
        .stop-address {
            color: #6b7280;
            font-size: 0.9em;
        }
        .stop-duration {
            text-align: right;
        }
        .duration-label {
            font-size: 0.8em;
            color: #6b7280;
        }
        .duration-value {
            font-weight: bold;
            color: #1f2937;
        }
        .travel-tips {
            background: #dbeafe;
            padding: 15px;
            border-radius: 6px;
            margin-bottom: 15px;
        }
        .tips-title {
            font-weight: bold;
            color: #1e40af;
            margin-bottom: 8px;
        }
        .tips-content {
            color: #1e40af;
            font-size: 0.9em;
        }
        .parking-section, .transit-section {
            margin-bottom: 15px;
        }
        .section-title {
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
        }
        .parking-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 10px;
        }
        .parking-item {
            background: white;
            padding: 10px;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
        }
        .parking-name {
            font-weight: bold;
            font-size: 0.9em;
            margin-bottom: 5px;
        }
        .parking-details {
            font-size: 0.8em;
            color: #6b7280;
        }
        .transit-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: white;
            padding: 10px;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            margin-bottom: 8px;
        }
        .transit-info {
            display: flex;
            align-items: center;
        }
        .transit-icon {
            margin-right: 10px;
            font-size: 1.2em;
        }
        .transit-details {
            font-size: 0.9em;
        }
        .transit-name {
            font-weight: bold;
        }
        .transit-route {
            color: #6b7280;
            font-size: 0.8em;
        }
        .transit-timing {
            text-align: right;
            font-size: 0.9em;
        }
        .transit-duration {
            font-weight: bold;
        }
        .transit-price {
            color: #6b7280;
        }
        .summary {
            background: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin-top: 30px;
        }
        .summary-title {
            font-size: 1.2em;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 15px;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
        }
        .summary-item {
            text-align: center;
        }
        .summary-label {
            font-size: 0.9em;
            color: #6b7280;
            margin-bottom: 5px;
        }
        .summary-value {
            font-weight: bold;
            color: #1f2937;
        }
        @media print {
            body { background: white; }
            .container { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="title">${tripPlan.title}</h1>
            <p class="description">${tripPlan.description}</p>
            <div class="trip-info">
                <div class="info-item">
                    <div class="info-label">Duration</div>
                    <div class="info-value">${formatDuration(tripPlan.totalDuration)}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Stops</div>
                    <div class="info-value">${tripPlan.stops.length}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">Travel Mode</div>
                    <div class="info-value">${tripPlan.travelMode.name}</div>
                </div>
            </div>
        </div>

        ${tripPlan.stops.map((stop, index) => `
            <div class="stop">
                <div class="stop-header">
                    <div style="display: flex; align-items: flex-start;">
                        <div class="stop-number">${index + 1}</div>
                        <div class="stop-info">
                            <div class="stop-name">${stop.location.name}</div>
                            <div class="stop-address">${stop.location.address}</div>
                        </div>
                    </div>
                    <div class="stop-duration">
                        <div class="duration-label">Duration</div>
                        <div class="duration-value">${formatDuration(stop.duration)}</div>
                    </div>
                </div>

                ${stop.travelTips ? `
                    <div class="travel-tips">
                        <div class="tips-title">💡 Travel Tips</div>
                        <div class="tips-content">${stop.travelTips}</div>
                    </div>
                ` : ''}

                ${tripPlan.travelMode.id === 'with-car' && stop.parkingSpots && stop.parkingSpots.length > 0 ? `
                    <div class="parking-section">
                        <div class="section-title">🚗 Nearby Parking</div>
                        <div class="parking-grid">
                            ${stop.parkingSpots.slice(0, 4).map(spot => `
                                <div class="parking-item">
                                    <div class="parking-name">${spot.name}</div>
                                    <div class="parking-details">
                                        <div>${formatDistance(spot.distance)} away</div>
                                        <div style="display: flex; justify-content: space-between;">
                                            <span style="text-transform: capitalize;">${spot.type}</span>
                                            <span style="font-weight: bold;">${spot.price}</span>
                                        </div>
                                        <div style="font-size: 0.7em;">${spot.availability}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                ${tripPlan.travelMode.id === 'without-car' && stop.transitOptions && stop.transitOptions.length > 0 ? `
                    <div class="transit-section">
                        <div class="section-title">🚌 Transit Options</div>
                        ${stop.transitOptions.slice(0, 3).map(option => `
                            <div class="transit-item">
                                <div class="transit-info">
                                    <div class="transit-icon">${getTransportIcon(option.type)}</div>
                                    <div class="transit-details">
                                        <div class="transit-name">${option.name}</div>
                                        ${option.route ? `<div class="transit-route">${option.route}</div>` : ''}
                                    </div>
                                </div>
                                <div class="transit-timing">
                                    <div class="transit-duration">${formatDuration(option.duration)}</div>
                                    <div class="transit-price">${option.price}</div>
                                    ${option.schedule ? `<div style="font-size: 0.7em; color: #9ca3af;">${option.schedule}</div>` : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `).join('')}

        <div class="summary">
            <div class="summary-title">Trip Summary</div>
            <div class="summary-grid">
                <div class="summary-item">
                    <div class="summary-label">Total Duration</div>
                    <div class="summary-value">${formatDuration(tripPlan.totalDuration)}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Total Distance</div>
                    <div class="summary-value">${tripPlan.totalDistance.toFixed(1)} km</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Travel Mode</div>
                    <div class="summary-value">${tripPlan.travelMode.name}</div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;

  // Create and download the HTML file
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${tripPlan.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_itinerary.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

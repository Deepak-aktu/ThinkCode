import React, { useState, useEffect, useMemo } from 'react';
import { Tooltip } from 'react-tooltip';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const CalendarHeatmap = ({ data, year: initialYear, availableYears, onYearChange }) => {
  const [currentYear, setCurrentYear] = useState(initialYear);
  const [isLoading, setIsLoading] = useState(false);

  // Update currentYear when initialYear prop changes
  useEffect(() => {
    if (initialYear && initialYear !== currentYear) {
      setCurrentYear(initialYear);
    }
  }, [initialYear]);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getColor = (count) => {
    if (count === 0) return 'bg-base-300 dark:bg-base-700';
    if (count <= 2) return 'bg-green-200 dark:bg-green-900';
    if (count <= 4) return 'bg-green-400 dark:bg-green-700';
    if (count <= 6) return 'bg-green-600 dark:bg-green-500';
    return 'bg-green-800 dark:bg-green-300';
  };

  // Function to get the week number of the year (ISO week for consistency)
  const getWeekNumber = (d) => {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return weekNo;
  };

  // Generate all days for the specified year and group them by week with proper month spacing
  const { weeks, monthPositions, totalSubmissions } = useMemo(() => {
    const days = [];
    const yearStart = new Date(Date.UTC(currentYear, 0, 1));
    const yearEnd = new Date(Date.UTC(currentYear, 11, 31));

    let currentDate = new Date(yearStart);
    while (currentDate <= yearEnd) {
      const dateString = currentDate.toISOString().split('T')[0];
      days.push({
        date: new Date(currentDate),
        dateString,
        count: data[dateString] || 0,
        dayOfWeek: currentDate.getUTCDay(),
        weekNumber: getWeekNumber(currentDate),
        month: currentDate.getUTCMonth()
      });
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }

    // Group days by week and month with proper spacing
    const groupedWeeks = [];
    let currentWeek = [];
    let currentMonth = -1;

    // Pad the first week if Jan 1st isn't a Sunday
    const firstDayOfYear = days[0];
    if (firstDayOfYear && firstDayOfYear.dayOfWeek !== 0) {
      for (let i = 0; i < firstDayOfYear.dayOfWeek; i++) {
        currentWeek.push(null);
      }
    }

    days.forEach(day => {
      // If month changes and we have days in current week, push the week
      if (day.month !== currentMonth && currentWeek.length > 0) {
        // Complete the current week with nulls if needed
        while (currentWeek.length < 7) {
          currentWeek.push(null);
        }
        groupedWeeks.push(currentWeek);
        currentWeek = [];
        
        // Add empty weeks between months for proper spacing
        const daysUntilSunday = (7 - day.dayOfWeek) % 7;
        if (daysUntilSunday > 0 && currentMonth !== -1) {
          const emptyWeek = Array(7).fill(null);
          groupedWeeks.push(emptyWeek);
        }
      }
      
      currentWeek.push(day);
      currentMonth = day.month;

      if (currentWeek.length === 7) {
        groupedWeeks.push(currentWeek);
        currentWeek = [];
      }
    });

    // Add any remaining days as the last week, padding with nulls if necessary
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      groupedWeeks.push(currentWeek);
    }

    // Calculate month positions for the header
    const calculatedMonthPositions = [];
    let lastMonth = -1;
    
    groupedWeeks.forEach((week, weekIndex) => {
      // Find first non-null day in the week to determine month
      const firstActualDay = week.find(day => day !== null);
      const currentMonth = firstActualDay ? firstActualDay.month : lastMonth;
      
      if (currentMonth !== lastMonth && currentMonth !== undefined && currentMonth !== -1) {
        calculatedMonthPositions.push({
          month: currentMonth,
          startWeekIndex: weekIndex,
          span: 1
        });
        lastMonth = currentMonth;
      } else if (calculatedMonthPositions.length > 0 && lastMonth !== -1) {
        // Extend the last month's span
        calculatedMonthPositions[calculatedMonthPositions.length - 1].span++;
      }
    });

    // Filter out invalid positions
    const finalMonthPositions = calculatedMonthPositions.filter(pos => 
      pos.month !== undefined && pos.month !== -1 && pos.span > 0
    );

    // Calculate total submissions for the current year
    const calculatedTotalSubmissions = Object.values(data).reduce((sum, count) => sum + count, 0);

    return { 
      weeks: groupedWeeks, 
      monthPositions: finalMonthPositions, 
      totalSubmissions: calculatedTotalSubmissions 
    };
  }, [data, currentYear]);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC'
    });
  };

  const handleYearChange = async (newYear) => {
    if (newYear === currentYear) return;

    setIsLoading(true);
    setCurrentYear(newYear);

    if (onYearChange) {
      await onYearChange(newYear);
    }

    setIsLoading(false);
  };

  const allAvailableYears = Array.from(
    new Set([...(availableYears || []), currentYear, new Date().getFullYear()])
  ).sort((a, b) => b - a);

  return (
    <div className="bg-base-100 rounded-xl shadow-md p-6 transition-colors duration-300 border border-base-300">
      {/* Header with Year Navigation */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-base-content flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 16 16">
            <path d="M4 0h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zm0 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H4z"/>
            <path d="M4 0h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zm0 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H4z"/>
          </svg>
          Submission Activity - {currentYear}
        </h2>

        {/* Year Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleYearChange(currentYear - 1)}
            disabled={isLoading}
            className="btn btn-sm btn-ghost hover:btn-primary disabled:btn-disabled"
          >
            <ChevronLeftIcon className="w-4 h-4" />
          </button>

          <select
            value={currentYear}
            onChange={(e) => handleYearChange(parseInt(e.target.value))}
            disabled={isLoading}
            className="select select-sm select-bordered bg-base-200 text-base-content"
          >
            {allAvailableYears.map(year => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <button
            onClick={() => handleYearChange(currentYear + 1)}
            disabled={isLoading || currentYear >= new Date().getFullYear()}
            className="btn btn-sm btn-ghost hover:btn-primary disabled:btn-disabled"
          >
            <ChevronRightIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <span className="loading loading-spinner loading-md text-primary"></span>
          <span className="ml-2 text-base-content">Loading...</span>
        </div>
      )}

      {/* Calendar Grid */}
      {!isLoading && (
        <>
          <div className="flex items-start gap-1 overflow-x-auto pb-2">
            {/* Weekday labels */}
            <div className="flex flex-col gap-[3px] mr-2 pt-7 text-right w-10 shrink-0">
              {weekdays.map((day) => (
                <div
                  key={day}
                  className="text-xs text-base-content/70 h-3 flex items-center justify-end font-medium"
                  style={{ fontSize: '10px' }}
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="flex-1 min-w-0">
              {/* Month header with proper spacing */}
              <div className="flex mb-1" style={{ marginLeft: '0px' }}>
                {monthPositions.map((pos, index) => (
                  <div
                    key={index}
                    className="text-xs text-base-content/70 text-left font-medium"
                    style={{
                      width: `${pos.span * 15}px`,
                      minWidth: `${pos.span * 15}px`,
                      paddingLeft: '2px'
                    }}
                  >
                    {months[pos.month]}
                  </div>
                ))}
              </div>

              {/* Heatmap grid with proper month spacing */}
              <div className="flex gap-[3px]">
                {weeks.map((week, weekIndex) => {
                  // Check if this is an empty spacer week
                  const isEmptyWeek = week.every(day => day === null);
                  
                  return (
                    <div 
                      key={weekIndex} 
                      className={`flex flex-col gap-[3px] ${isEmptyWeek ? 'opacity-0' : ''}`}
                    >
                      {week.map((day, dayIndex) => {
                        if (!day) {
                          return (
                            <div
                              key={`empty-${weekIndex}-${dayIndex}`}
                              className="w-3 h-3 rounded-sm bg-transparent"
                            />
                          );
                        }

                        const tooltipId = `day-${day.dateString}`;

                        return (
                          <React.Fragment key={day.dateString}>
                            <div
                              data-tooltip-id={tooltipId}
                              data-tooltip-content={`${day.count} submission${day.count !== 1 ? 's' : ''} on ${formatDate(day.date)}`}
                              className={`w-3 h-3 rounded-sm border border-base-300/30 cursor-pointer transition-all hover:scale-125 ${getColor(day.count)}`}
                            />
                            <Tooltip
                              id={tooltipId}
                              className="z-50"
                              place="top"
                            />
                          </React.Fragment>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stats and Legend */}
          <div className="mt-6">
            {/* Year Statistics */}
            <div className="text-center mb-4">
              <p className="text-sm text-base-content/70">
                <span className="font-semibold text-base-content">{totalSubmissions}</span> submissions in {currentYear}
              </p>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-between max-w-xs mx-auto">
              <span className="text-sm text-base-content/70">Less</span>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-sm bg-base-300 dark:bg-base-700" title="No submissions"></div>
                <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900" title="1-2 submissions"></div>
                <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-700" title="3-4 submissions"></div>
                <div className="w-3 h-3 rounded-sm bg-green-600 dark:bg-green-500" title="5-6 submissions"></div>
                <div className="w-3 h-3 rounded-sm bg-green-800 dark:bg-green-300" title="7+ submissions"></div>
              </div>
              <span className="text-sm text-base-content/70">More</span>
            </div>
          </div>

          {totalSubmissions === 0 && (
            <div className="text-center mt-4 p-4 bg-warning/10 rounded-lg">
              <p className="text-warning text-sm">
                No submission data found for {currentYear}.
                Make sure you have accepted submissions in this year.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CalendarHeatmap;
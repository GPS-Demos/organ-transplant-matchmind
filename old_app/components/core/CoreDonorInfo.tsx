import React from 'react';
import Card from '../Card';
import Section from '../Section';
import { DonorData } from '../../types';

interface CoreDonorInfoProps {
  donorData: DonorData;
}

const StatCard: React.FC<{ title: string; value: string; children?: React.ReactNode }> = ({ title, value, children }) => (
    <div className="bg-white dark:bg-gray-800/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{title}</dt>
        <dd className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 flex items-center space-x-2">
            {children}
            <span>{value}</span>
        </dd>
    </div>
);

const InfoListItem: React.FC<{ label: string; value: string; children?: React.ReactNode }> = ({ label, value, children }) => (
    <div className="flex justify-between py-3 text-sm">
        <dt className="font-medium text-gray-600 dark:text-gray-300 flex items-center">{children}{label}</dt>
        <dd className="text-gray-800 dark:text-gray-100 text-right">{value}</dd>
    </div>
);

const TimelineEvent: React.FC<{ title: string; date: string; time: string; icon: React.ReactNode; isFirst?: boolean; isLast?: boolean }> = ({ title, date, time, icon, isFirst, isLast }) => (
    <div className="relative flex flex-col items-center w-1/3">
        {!isFirst && <div className="absolute top-4 left-0 w-1/2 h-0.5 bg-gray-300 dark:bg-gray-600"></div>}
        {!isLast && <div className="absolute top-4 right-0 w-1/2 h-0.5 bg-gray-300 dark:bg-gray-600"></div>}
        <div className="relative z-10 w-8 h-8 flex items-center justify-center bg-blue-500 text-white rounded-full ring-4 ring-white dark:ring-gray-800">
            {icon}
        </div>
        <div className="mt-2 text-center">
            <h4 className="font-semibold text-gray-800 dark:text-gray-200">{title}</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">{date}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">{time}</p>
        </div>
    </div>
);

const CoreDonorInfo: React.FC<CoreDonorInfoProps> = ({ donorData }) => {
  const data = donorData.summary;

  const [admissionDate, admissionTime] = data.dateOfAdmission.split(' / ');
  const [deathDate, deathTime] = data.pronouncementOfDeath.split(' / ');
  const orDate = data.orDate;

  return (
    <div className="space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Donor ID" value={data.donorId} />
            <StatCard title="Age / Sex" value={`${data.age} / ${data.sex}`} />
            <StatCard title="Blood Type" value={data.bloodType} />
            <StatCard title="KDPI" value={data.kdpi} />
        </div>

        <Card>
            <Section title="Event Timeline">
                <div className="flex justify-between items-start pt-4">
                    <TimelineEvent 
                        title="Admission" 
                        date={admissionDate} 
                        time={admissionTime}
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" /><path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" /></svg>}
                        isFirst
                    />
                    <TimelineEvent 
                        title="Brain Death" 
                        date={deathDate}
                        time={deathTime}
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>}
                    />
                    <TimelineEvent 
                        title="Scheduled OR" 
                        date={orDate}
                        time="TBD"
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>}
                        isLast
                    />
                </div>
            </Section>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
                <Section title="Physical & Death Details">
                    <dl className="divide-y divide-gray-200 dark:divide-gray-700">
                        <InfoListItem label="Height" value={data.height} />
                        <InfoListItem label="Weight" value={data.weight} />
                        <InfoListItem label="BMI" value={data.bmi} />
                        <InfoListItem label="Ideal Body Weight" value={data.idealBodyWeight} />
                    </dl>
                    <dl className="mt-4 divide-y divide-gray-200 dark:divide-gray-700 border-t border-gray-200 dark:border-gray-700">
                         <InfoListItem label="Cause of Death" value={data.causeOfDeath} />
                         <InfoListItem label="Mechanism of Injury" value={data.mechanismOfInjury} />
                    </dl>
                </Section>
            </Card>
            <Card>
                <Section title="Clinical & Case Information">
                    <dl className="divide-y divide-gray-200 dark:divide-gray-700">
                        <InfoListItem label="Match ID" value={data.matchId} />
                        <InfoListItem label="DCD vs. Brain Death" value={data.dcdVsBrainDeath} />
                        <InfoListItem label="Race" value={data.race} />
                        <InfoListItem label="Total Days on Vent" value={String(data.totalDaysOnVent)} />
                    </dl>
                     <div className="mt-6">
                        <h4 className="font-medium text-gray-600 dark:text-gray-300 text-sm">Circumstance of Death</h4>
                        <p className="text-gray-800 dark:text-gray-100 text-sm mt-2 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-md border dark:border-gray-600">{data.circumstanceOfDeath}</p>
                    </div>
                </Section>
            </Card>
        </div>
    </div>
  );
};

export default CoreDonorInfo;
"use client";

import * as React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import {
  Users,
  Clock,
  CheckCircle,
  Stethoscope,
  FileText,
  FlaskConical,
  ChevronRight,
  Play,
} from "lucide-react";

export default function DoctorDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-normal text-ink tracking-tight">Doctor Dashboard</h1>
        <p className="mt-1 text-body">Your patients and consultations for today</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">12</p>
              <p className="text-xs text-muted">Patients Today</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-accent-yellow/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-accent-yellow" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">4</p>
              <p className="text-xs text-muted">Waiting</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-semantic-up/10 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-semantic-up" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">8</p>
              <p className="text-xs text-muted">Completed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-ink font-mono">3</p>
              <p className="text-xs text-muted">Lab Pending</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Waiting Patients */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Waiting Patients
            </CardTitle>
            <Link href="/queue">
              <Button variant="ghost" size="sm">
                View Queue <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {waitingPatients.map((patient, i) => (
                <div
                  key={patient.id}
                  className="flex items-center justify-between py-3 border-b border-hairline-soft last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-surface-strong flex items-center justify-center text-xs font-semibold text-ink">
                      #{i + 1}
                    </div>
                    <Avatar firstName={patient.firstName} lastName={patient.lastName} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {patient.firstName} {patient.lastName}
                      </p>
                      <p className="text-xs text-muted font-mono">{patient.mrn}</p>
                    </div>
                  </div>
                  <Link href={`/doctor/consultation/${patient.id}`}>
                    <Button variant="primary" size="sm">
                      <Play className="h-3 w-3 mr-1" />
                      Start
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Consultations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4" />
              Recent Consultations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentConsultations.map((consultation) => (
                <div
                  key={consultation.id}
                  className="flex items-center justify-between py-3 border-b border-hairline-soft last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{consultation.patientName}</p>
                    <p className="text-xs text-muted mt-0.5">
                      {consultation.diagnosis || consultation.chiefComplaint}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">{consultation.time}</p>
                    <Badge variant="success" size="sm">Done</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Lab Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4" />
            Pending Lab Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {pendingLabs.map((lab) => (
              <div
                key={lab.id}
                className="flex items-center justify-between py-3 border-b border-hairline-soft last:border-0"
              >
                <div className="flex items-center gap-3">
                  <Avatar firstName={lab.patientFirstName} lastName={lab.patientLastName} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {lab.patientFirstName} {lab.patientLastName}
                    </p>
                    <p className="text-xs text-muted">{lab.testName}</p>
                  </div>
                </div>
                <Badge variant="warning" size="sm">{lab.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

const waitingPatients = [
  { id: "1", firstName: "Abebe", lastName: "Kebede", mrn: "AMEN-0024" },
  { id: "2", firstName: "Fatima", lastName: "Hassan", mrn: "AMEN-0023" },
  { id: "3", firstName: "Dawit", lastName: "Tesfaye", mrn: "AMEN-0022" },
];

const recentConsultations = [
  { id: "1", patientName: "Hana Mulugeta", diagnosis: "Upper respiratory infection", chiefComplaint: "Cough and fever", time: "9:15 AM" },
  { id: "2", patientName: "Yonas Alemayehu", diagnosis: "Hypertension", chiefComplaint: "Headache", time: "8:45 AM" },
  { id: "3", patientName: "Selam Welday", diagnosis: "Gastritis", chiefComplaint: "Abdominal pain", time: "8:30 AM" },
];

const pendingLabs = [
  { id: "1", patientFirstName: "Abebe", patientLastName: "Kebede", testName: "CBC", status: "Processing" },
  { id: "2", patientFirstName: "Fatima", patientLastName: "Hassan", testName: "Malaria Test", status: "Ordered" },
  { id: "3", patientFirstName: "Dawit", patientLastName: "Tesfaye", testName: "Urinalysis", status: "Collected" },
];

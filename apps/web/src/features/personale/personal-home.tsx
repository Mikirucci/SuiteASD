"use client";

import { UserRound } from "lucide-react";
import { EmptyState, SectionHeading } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { usePermission } from "@/hooks/use-permission";
import { PersonalAppointments } from "./personal-home-appointments";
import { SubjectTiles } from "./personal-home-tiles";
import { usePersonalSubjects } from "./subjects";

/** Home of the personal area: the next appointment with its answer, documents and payments at a glance, then the agenda. */
export function PersonalHome() {
  const { me } = useAuth();
  const subjects = usePersonalSubjects();
  const canRespond = usePermission("convocations:respond");
  if (!me) return null;

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <SectionHeading as="h1" title={`Ciao ${me.user.firstName}`} description={me.society?.name} />
      {subjects.length === 0 ? (
        <EmptyState
          icon={UserRound}
          title="Nessun tesserato collegato al tuo account"
          description="Chiedi alla segreteria della società di collegare il tuo profilo, oppure iscriviti con il link che ti hanno dato."
        />
      ) : (
        <PersonalAppointments subjects={subjects} canRespond={canRespond}>
          <div className="flex flex-col gap-4">
            {subjects.map((subject) => (
              <SubjectTiles key={subject.memberId} subject={subject} named={subjects.length > 1} />
            ))}
          </div>
        </PersonalAppointments>
      )}
    </div>
  );
}

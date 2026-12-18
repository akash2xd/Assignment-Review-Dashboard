import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AssignmentCard } from '../components/student/AssignmentCard';
import { SubmissionConfirmModal } from '../components/student/SubmissionConfirmModal';
import type { Assignment, Submission } from '../types';

const sampleAssignment: Assignment = {
  id: 'asgn-test',
  title: 'Two-Step Submission Demo',
  description: 'Verify that confirming submission requires two explicit steps.',
  dueDate: '2099-01-15',
  driveLink: 'https://drive.google.com/drive/folders/test',
  createdBy: 'admin-meera',
  assignedTo: ['stu-aarav'],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

function Harness() {
  const [modalOpen, setModalOpen] = useState(false);
  const [submission, setSubmission] = useState<Submission | undefined>(undefined);

  return (
    <>
      <AssignmentCard
        assignment={sampleAssignment}
        submission={submission}
        status={submission?.status === 'submitted' ? 'submitted' : 'pending'}
        professorName="Dr. Meera Iyer"
        onRequestSubmit={() => setModalOpen(true)}
      />
      <SubmissionConfirmModal
        assignment={sampleAssignment}
        isOpen={modalOpen}
        onCancel={() => setModalOpen(false)}
        onConfirm={() => {
          setSubmission({
            id: 'asgn-test__stu-aarav',
            assignmentId: 'asgn-test',
            studentId: 'stu-aarav',
            status: 'submitted',
            submittedAt: new Date().toISOString(),
          });
          setModalOpen(false);
        }}
      />
    </>
  );
}

describe('two-step submission confirmation flow', () => {
  it('opens confirmation modal first, respects cancel, and updates status on confirm', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    // Step 1: Click "Yes, I have submitted"
    await user.click(screen.getByRole('button', { name: /yes, i have submitted/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText(/are you sure\? this can't be undone\./i)
    ).toBeInTheDocument();

    // Cancel keeps status pending
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole('button', { name: /yes, i have submitted/i })
    ).toBeInTheDocument();

    // Repeat and confirm
    await user.click(screen.getByRole('button', { name: /yes, i have submitted/i }));
    await user.click(screen.getByRole('button', { name: /confirm submission/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getAllByText(/submitted/i).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.queryByRole('button', { name: /yes, i have submitted/i })
    ).not.toBeInTheDocument();
  });
});

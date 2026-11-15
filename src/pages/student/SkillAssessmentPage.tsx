import React, { useState } from 'react';
import {
  Award,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { skillService } from '../../services/skillService';
import { studentService } from '../../services/studentService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { Assessment, AssessmentResult } from '../../types';

export const SkillAssessmentPage: React.FC = () => {
  const { success, error } = useToast();
  const profile = studentService.getProfile();
  const assessments = skillService.getAssessments();
  const [history, setHistory] = useState<AssessmentResult[]>(() =>
    skillService.getAssessmentResults(profile.id)
  );

  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizCompletedResult, setQuizCompletedResult] = useState<AssessmentResult | null>(null);

  const startQuiz = (asm: Assessment) => {
    setActiveAssessment(asm);
    setCurrentQIndex(0);
    setSelectedAnswers({});
    setQuizCompletedResult(null);
  };

  const handleSelectOption = (qId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!activeAssessment) return;
    const res = skillService.submitAssessment(activeAssessment.id, selectedAnswers, profile.id);
    if (res) {
      setQuizCompletedResult(res);
      setHistory(skillService.getAssessmentResults(profile.id));
      if (res.passed) {
        success(`Passed with ${res.score}%. Skill verified on your profile.`, 'Passed');
      } else {
        error(`Scored ${res.score}%. Passing threshold is ${activeAssessment.passingScore}%.`);
      }
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle space-y-1">
        <h2 className="text-xl font-semibold text-neutral-900">
          Skill Assessments & Verification
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl">
          Validate technical competencies through rule-based evaluation. Passing awarded badges increase candidate visibility in recruiter searches.
        </p>
      </div>

      {/* Available Assessments Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Assessment Blueprints
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {assessments.map((asm) => {
            const pastAttempt = history.find((h) => h.skillName === asm.skillName);

            return (
              <Card key={asm.id} className="p-4 flex flex-col justify-between hover:border-neutral-300 transition-colors">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase text-neutral-400">
                      {asm.category}
                    </span>
                    <Badge variant={pastAttempt?.passed ? 'success' : 'default'} size="xs" hasDot={pastAttempt?.passed}>
                      {pastAttempt?.passed ? `${pastAttempt.score}%` : 'Not Taken'}
                    </Badge>
                  </div>

                  <h4 className="text-sm font-semibold text-neutral-900">
                    {asm.skillName}
                  </h4>
                  <p className="text-xs text-neutral-400">
                    {asm.questions.length} questions • {asm.durationMinutes} min • Pass: {asm.passingScore}%
                  </p>
                </div>

                <div className="pt-4">
                  <Button
                    variant={pastAttempt?.passed ? 'secondary' : 'primary'}
                    size="xs"
                    className="w-full justify-center"
                    onClick={() => startQuiz(asm)}
                    rightIcon={<ChevronRight className="w-3 h-3" />}
                  >
                    {pastAttempt ? 'Retake' : 'Start'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Assessment History Table */}
      <Card>
        <CardHeader className="border-b border-neutral-100 pb-3">
          <CardTitle>Assessment Record</CardTitle>
          <p className="text-xs text-neutral-500">
            Log of previously completed competency quizzes.
          </p>
        </CardHeader>
        <CardContent className="pt-2">
          {history.length === 0 ? (
            <p className="text-xs text-neutral-400 text-center py-6">
              No assessments completed yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Skill Assessment</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {history.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium text-neutral-900">
                      {record.skillName}
                    </TableCell>
                    <TableCell className="text-xs text-neutral-500">
                      {record.category}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-neutral-900">
                        {record.score}%
                      </span>
                      <span className="text-[11px] text-neutral-400 ml-1">
                        ({record.correctAnswers}/{record.totalQuestions})
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={record.passed ? 'success' : 'danger'} size="xs" hasDot>
                        {record.passed ? 'Verified' : 'Failed'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-neutral-500">
                      {new Date(record.takenAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Quiz Modal Runner */}
      {activeAssessment && (
        <Modal
          isOpen={true}
          onClose={() => setActiveAssessment(null)}
          title={quizCompletedResult ? `${activeAssessment.skillName} Result` : `${activeAssessment.skillName} Assessment`}
          size="md"
        >
          {quizCompletedResult ? (
            <div className="space-y-4 py-2 text-center">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto ${
                  quizCompletedResult.passed
                    ? 'bg-green-50 text-green-600'
                    : 'bg-red-50 text-red-600'
                  }`}
              >
                {quizCompletedResult.passed ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <AlertCircle className="w-6 h-6" />
                )}
              </div>

              <div>
                <h3 className="text-lg font-semibold text-neutral-900">
                  {quizCompletedResult.passed ? 'Assessment Passed' : 'Passing Threshold Not Met'}
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  You scored <strong>{quizCompletedResult.score}%</strong> ({quizCompletedResult.correctAnswers} of {quizCompletedResult.totalQuestions} questions correct).
                </p>
              </div>

              {quizCompletedResult.passed ? (
                <p className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-lg border border-neutral-200">
                  Skill has been marked as verified on your profile.
                </p>
              ) : (
                <p className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-lg border border-neutral-200">
                  Review the recommended modules and retake this evaluation at any time.
                </p>
              )}

              <Button
                variant="primary"
                size="sm"
                onClick={() => setActiveAssessment(null)}
                className="mx-auto"
              >
                Close
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-neutral-500 pb-2 border-b border-neutral-100">
                <span>
                  Question {currentQIndex + 1} of {activeAssessment.questions.length}
                </span>
                <span className="font-medium text-neutral-800">
                  {Math.round(((currentQIndex + 1) / activeAssessment.questions.length) * 100)}%
                </span>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-medium text-neutral-900 leading-snug">
                  {activeAssessment.questions[currentQIndex].text}
                </h4>

                <div className="space-y-1.5 pt-1">
                  {activeAssessment.questions[currentQIndex].options.map((opt, oIdx) => {
                    const qId = activeAssessment.questions[currentQIndex].id;
                    const isSelected = selectedAnswers[qId] === oIdx;

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(qId, oIdx)}
                        className={`w-full text-left p-3 rounded-lg border text-xs transition-colors flex items-start gap-2.5 ${
                          isSelected
                            ? 'border-neutral-900 bg-neutral-50 text-neutral-900 font-medium'
                            : 'border-neutral-200 hover:border-neutral-300 text-neutral-700'
                          }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5 ${
                            isSelected
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-300 text-neutral-500'
                            }`}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <ModalFooter>
                {currentQIndex > 0 && (
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => setCurrentQIndex(currentQIndex - 1)}
                  >
                    Previous
                  </Button>
                )}

                {currentQIndex < activeAssessment.questions.length - 1 ? (
                  <Button
                    variant="primary"
                    size="xs"
                    disabled={selectedAnswers[activeAssessment.questions[currentQIndex].id] === undefined}
                    onClick={() => setCurrentQIndex(currentQIndex + 1)}
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="xs"
                    disabled={selectedAnswers[activeAssessment.questions[currentQIndex].id] === undefined}
                    onClick={handleSubmitQuiz}
                  >
                    Submit
                  </Button>
                )}
              </ModalFooter>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};

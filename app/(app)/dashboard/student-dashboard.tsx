'use client'
import { DashboardAnnouncementCard } from "@/components/dashboard/dashboard-announcement-card";
import { useOnlineCount } from "@/providers/presence-provider";
import { useAnnouncement } from "@/hooks/use-announcement";
import { openStudyLink } from "@/lib/study-link";
import { useAuth } from '@/providers/auth-provider';
import Image from "next/image";
import { useStudentDashboard } from '@/hooks/use-dashboard';
import { useLeaderboard } from '@/hooks/use-leaderboard';
import { TopStudentsCard } from '@/components/dashboard/top-students-card';

import { StatCardsGrid } from '@/components/dashboard/stat-card';
import { CountdownCard } from '@/components/dashboard/countdown-card';
import { LeaderboardCard } from '@/components/dashboard/leaderboard-card';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";

import {
  Pencil,
  Check,
  X,
  Video,
  CalendarDays,
} from "lucide-react";

import { useUpdateLearningGoal } from "@/hooks/use-update-learning-goal";
import { useStudentExams } from "@/hooks/use-student-exams";
import { StudentScheduleCard } from "@/components/dashboard/student-schedule-card";

const StudentProgressChart = dynamic(
  () =>
    import('@/components/dashboard/dashboard-charts').then(
      (module) => module.StudentProgressChart
    ),
  {
    ssr: false,
    loading: () => (
      <Skeleton className="h-[350px] w-full rounded-2xl" />
    ),
  }
);

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function StudentDashboard() {
  const { profile } = useAuth();
  const studentDashboard = useStudentDashboard();

  const updateLearningGoal = useUpdateLearningGoal();

  const [editingGoal, setEditingGoal] = useState(false);
  const [goal, setGoal] = useState("");

  const onlineCount = useOnlineCount();
  const [showSchedule, setShowSchedule] = useState(false);
  const leaderboard = useLeaderboard();
  const announcement = useAnnouncement();
  const studentExams = useStudentExams();

  const dashboard = studentDashboard.data;
  const learningGoal = dashboard?.profile?.learning_goal ?? "";

  useEffect(() => {
    if (dashboard?.profile?.learning_goal !== undefined) {
      setGoal(dashboard.profile.learning_goal ?? "");
    }
  }, [dashboard?.profile?.learning_goal]);

  async function handleSaveGoal() {
    const value = goal.trim();
    try {
      await updateLearningGoal.mutateAsync(value);
      setEditingGoal(false);
      toast.success("Đã cập nhật mục tiêu học tập");
    } catch (error) {
      console.error("UPDATE LEARNING GOAL ERROR:", error);
      toast.error("Không thể cập nhật mục tiêu");
    }
  }

  function handleStartEditGoal() {
    setGoal(learningGoal);
    setEditingGoal(true);
  }

  if (
    studentDashboard.isLoading ||
    leaderboard.isLoading ||
    announcement.isLoading
  ) {
    return (
      <div className="flex justify-center py-20 font-medium text-slate-500">
        Đang húc . . .
      </div>
    );
  }

  const periodicNotifications = (studentExams.data ?? []).filter(
    (exam) =>
      exam.category === "PERIODIC" &&
      !exam.hasSubmittedAttempt &&
      exam.lastAttemptAt == null &&
      (exam.canStart || exam.inProgress)
  );

  return (
    <div className="flex flex-col gap-6">
      {/* KHỐI HERO: Lời chào và tình hình học tập */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-24">
        {/* KHỐI 1: Lời chào & Mục tiêu */}
        <div className="col-span-2 rounded-2xl border border-slate-200/75 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-18">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
                <span className="flex items-center gap-1.5 text-[#E68A00] dark:text-[#F59E0B]">
                  <span className="text-sm">👋</span>
                  <span>{greeting()}</span>
                </span>
                <span className="text-[#E68A00] dark:text-[#F59E0B]">•</span>
                <span className="text-slate-400 dark:text-slate-500 font-semibold">
                  KHÓA 2K9 CHIẾN BINH
                </span>
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {dashboard?.profile?.full_name ?? profile?.full_name}
              </h2>

              <div className="pt-0.5">
                {!editingGoal ? (
                  <button
                    type="button"
                    onClick={handleStartEditGoal}
                    className="group inline-flex items-center gap-2 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-4 py-1.5 transition-all hover:bg-[#FEF3C7] dark:border-amber-900/50 dark:bg-amber-950/30"
                  >
                    <span className="text-base leading-none">🎯</span>
                    <span className="text-sm text-slate-800 dark:text-slate-200">
                      <strong className="font-extrabold uppercase text-[#9A3412] dark:text-[#FB923C]">
                        {learningGoal || "TRÂU LAI BÒ 2K9"}
                      </strong>
                    </span>
                    <Pencil className="h-3.5 w-3.5 text-amber-700/60 opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                ) : (
                  <div className="flex max-w-md items-center gap-2">
                    <span className="text-base">🎯</span>
                    <Input
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      placeholder="Nhập mục tiêu hoặc danh hiệu..."
                      maxLength={200}
                      autoFocus
                      className="h-8.5 rounded-full border-[#FDE68A] bg-white px-3 text-sm font-bold text-slate-900 shadow-2xs focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleSaveGoal();
                        if (e.key === "Escape") {
                          setGoal(learningGoal);
                          setEditingGoal(false);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 rounded-full text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                      disabled={updateLearningGoal.isPending}
                      onClick={() => void handleSaveGoal()}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      disabled={updateLearningGoal.isPending}
                      onClick={() => {
                        setGoal(learningGoal);
                        setEditingGoal(false);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

<div className="flex flex-wrap items-center gap-2 sm:justify-end">
  {profile?.link_zoom && (
    <button
      type="button"
      onClick={() => openStudyLink(profile.link_zoom)}
      className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-[#DCE8FC] bg-[#F1F6FE] py-1 pl-1 pr-3 text-xs font-bold text-[#1D5BD8] transition-all hover:bg-[#E5EFFF] active:scale-95"
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-[8px] bg-[#2563EB] text-white">
        <Video className="size-3.5 stroke-[2.4]" />
      </span>
      <span>Vào Zoom</span>
    </button>
  )}

  <button
    type="button"
    onClick={() => setShowSchedule(true)}
    className="inline-flex items-center gap-2 rounded-full border border-[#D7F5E5] bg-[#F0FBF5] py-1 pl-1 pr-3 text-xs font-bold text-[#047857] transition-all hover:bg-[#E2F7EB] active:scale-95"
  >
    <span className="flex size-6 shrink-0 items-center justify-center rounded-[8px] bg-[#059669] text-white">
      <CalendarDays className="size-3.5 stroke-[2.4]" />
    </span>
    <span>Thời khóa biểu</span>
  </button>
</div>
          </div>
        </div>

        {/* KHỐI 2: Số người đang cày */}
        <div className="col-span-1 flex flex-col items-center justify-center rounded-xl border bg-card p-4 sm:p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-bold tabular-nums text-primary sm:text-4xl">
              {20 + onlineCount}
            </span>
            <Image
              src="/trau.png"
              alt="Trâu đang cày"
              width={42}
              height={42}
              className="object-contain sm:h-[52px] sm:w-[52px]"
            />
          </div>
          <p className="mt-1 text-base font-semibold tracking-wide text-foreground sm:text-xl">
            ĐANG CÀY
          </p>
        </div>

      </div>

{/* THÔNG BÁO VÀ HẠN NỘP BÀI THI CHUẨN DESIGN */}
      <DashboardAnnouncementCard
        userId={profile?.id}
        announcement={announcement.data}
        periodicNotifications={periodicNotifications}
        examsLoading={studentExams.isPending || studentExams.isRefetching}
        examsError={studentExams.isError}
        onRetryExams={() => { void studentExams.refetch(); }}
      />

      {/* ĐẾM NGƯỢC NGÀY THI */}
      <CountdownCard />

{/* 4 CARD THỐNG KÊ (STAT CARDS) */}
      <StatCardsGrid
        completedLessons={dashboard?.completedLessons ?? 0}
        totalLessons={dashboard?.totalLessons ?? 0}
        pendingExams={dashboard?.pendingExams ?? 0}
        averageScore={Number(dashboard?.averagePeriodicScore ?? 0)}
        rank={dashboard?.ranking?.rank ?? 1}
        totalStudents={dashboard?.ranking?.totalStudents ?? 1}
        topPercent={dashboard?.ranking?.topPercent}
      />

      {/* TOP 3 HỌC SINH XUẤT SẮC */}
<div id="top-students-section">
        <TopStudentsCard
          entries={leaderboard.data?.excellent ?? []}
          currentStudentScore={Number(dashboard?.averagePeriodicScore ?? 0)}
          currentStudentId={profile?.id}
        />
      </div>

      {/* BẢNG XẾP HẠNG HỌC VIÊN */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 1. TOP HỌC GIỎI (Bắt đầu từ Rank 4) */}
        <LeaderboardCard
          title="Top Học Giỏi"
          icon="🏆"
          description="Top học sinh có điểm kiểm tra cao nhất"
          badgeLabel="Toàn Khoá"
          entries={leaderboard.data?.excellent?.slice(3) ?? []}
          startRank={4}
        />

        {/* 2. KHU VỰC CẦN TĂNG TỐC (Màu đỏ cảnh báo) */}
        <LeaderboardCard
          title="Top Học Dở"
          icon="⚡"
          description="Top học sinh cần cố gắng rất rất nhiều"
          badgeLabel="Đôn đốc"
          variant="warning"
          entries={leaderboard.data?.lowHomework ?? []}
        />

        {/* 4. THỢ SĂN TIỀN THƯỞNG */}
        <LeaderboardCard
          title="Thợ Săn Tiền Thưởng"
          icon="💰"
          description="Chăm học có tiền"
          badgeLabel="Học Bổng"
          entries={leaderboard.data?.rewardMoney ?? []}
          valueType="money"
        />
      </div>

      {/* BIỂU ĐỒ TIẾN ĐỘ ĐIỂM SỐ CÁ NHÂN */}
{/* 2. Gắn id="progress-chart-section" quanh StudentProgressChart */}
      <div id="progress-chart-section">
        <StudentProgressChart
          averageScore={Number(dashboard?.averagePeriodicScore ?? 0)}
        />
      </div>

      {/* POPUP THỜI KHÓA BIỂU */}
      <Dialog open={showSchedule} onOpenChange={setShowSchedule}>
        <DialogContent className="sm:max-w-3xl w-full">
          <DialogHeader>

          </DialogHeader>
          <div className="max-h-[75vh] overflow-y-auto pr-1">
            <StudentScheduleCard />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

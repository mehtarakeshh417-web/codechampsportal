import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import StatCard from "@/components/StatCard";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { BookOpen, FileText, Users, CheckCircle, Sparkles, Code } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { getTeacherStudents, teachers } = useData();
  const navigate = useNavigate();

  const teacher = teachers.find((t) => t.user_id === user?.id);
  const myClasses = teacher?.classes || [];
  const myStudents = getTeacherStudents(user?.id || "");

  const [assignmentCount, setAssignmentCount] = useState(0);
  const [projectCount, setProjectCount] = useState(0);

  useEffect(() => {
    if (!teacher?.id) return;
    Promise.all([
      supabase.from("assignments").select("id", { count: "exact", head: true }).eq("teacher_id", teacher.id),
      supabase.from("projects").select("id", { count: "exact", head: true }).eq("teacher_id", teacher.id),
    ]).then(([aRes, pRes]) => {
      setAssignmentCount(aRes.count || 0);
      setProjectCount(pRes.count || 0);
    });
  }, [teacher?.id]);

  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-3xl font-bold mb-1 text-white">
          Welcome, <span className="text-gradient-brand">{user?.displayName}</span>
        </h1>
        <p className="text-white/90 font-body font-bold mb-8">{user?.schoolName} • Teacher Dashboard</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={BookOpen} label="My Classes" value={myClasses.length} glowClass="neon-glow-orange" delay={0.1} expandable>
          {myClasses.length === 0 ? (
            <p className="text-white/80 text-sm font-body font-semibold">No classes assigned</p>
          ) : (
            <div className="space-y-2">
              {myClasses.map((cls) => {
                const count = myStudents.filter((s) => cls.startsWith(s.class)).length;
                return (
                  <div key={cls} className="flex items-center justify-between py-1 cursor-pointer hover:bg-white/5 rounded px-2 -mx-2" onClick={() => navigate("/dashboard/classes")}>
                    <span className="text-sm text-white font-body font-semibold">{cls}</span>
                    <span className="text-xs text-white/80 font-semibold">{count} students</span>
                  </div>
                );
              })}
            </div>
          )}
        </StatCard>
        <StatCard icon={Users} label="Total Students" value={myStudents.length} glowClass="neon-glow-blue" delay={0.2} expandable>
          {myStudents.length === 0 ? (
            <p className="text-white/80 text-sm font-body font-semibold">No students assigned</p>
          ) : (
            <div className="space-y-2">
              {myStudents.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-1">
                  <div className="min-w-0">
                    <span className="text-sm text-white font-body font-semibold block truncate">{s.name}</span>
                    <span className="text-[11px] text-neon-blue/80 font-body">Username: {s.username || "—"}</span>
                  </div>
                  <span className="text-xs text-white/80 font-semibold">{s.class} ({s.section})</span>
                </div>
              ))}
            </div>
          )}
        </StatCard>
        <StatCard icon={FileText} label="Assignments Created" value={assignmentCount} glowClass="neon-glow-green" delay={0.3} onClick={() => navigate("/dashboard/assignments")} />
        <StatCard icon={CheckCircle} label="Projects Assigned" value={projectCount} glowClass="neon-glow-purple" delay={0.4} onClick={() => navigate("/dashboard/projects")} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="glass-card p-6 cursor-pointer hover:border-white/25 transition-colors" onClick={() => navigate("/dashboard/classes")}>
          <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2 text-white">
            <BookOpen className="w-5 h-5 text-neon-orange" /> My Classes
          </h2>
          {myClasses.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-10 h-10 text-white/20 mx-auto mb-3" />
              <p className="text-white/80 font-body text-sm font-semibold">No classes assigned yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myClasses.map((cls) => {
                const classStudents = myStudents.filter((s) => cls.startsWith(s.class));
                return (
                  <div key={cls} className="card-row hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-body text-sm font-bold text-white">{cls}</span>
                      <span className="text-xs text-white/80 font-semibold">{classStudents.length} students</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2 text-white">
            <Sparkles className="w-5 h-5 text-neon-purple" /> Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: FileText, label: "Create Assignment", color: "from-neon-blue to-neon-purple", path: "/dashboard/assignments" },
              { icon: Sparkles, label: "AI Generate", color: "from-neon-purple to-neon-pink", path: "/dashboard/assignments" },
              { icon: Code, label: "Assign Project", color: "from-neon-green to-neon-blue", path: "/dashboard/projects" },
              { icon: CheckCircle, label: "Review Submissions", color: "from-neon-orange to-neon-pink", path: "/dashboard/assignments" },
            ].map((a) => (
              <button key={a.label} onClick={() => navigate(a.path)} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/10 hover:bg-white/15 transition-all hover:scale-105">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center`}>
                  <a.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-body text-white font-bold">{a.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TeacherDashboard;

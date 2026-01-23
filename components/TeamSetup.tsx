import React, { useState } from 'react';
import { Member } from '../types';
import { generateId } from '../lib/utils';
import { Plus, Trash2, User, UserPlus } from 'lucide-react';

interface TeamSetupProps {
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  onNext: () => void;
}

export const TeamSetup: React.FC<TeamSetupProps> = ({ members, setMembers, onNext }) => {
  const [newMember, setNewMember] = useState<Partial<Member>>({
    name: '',
    role: '',
    skills: '',
    personality: '',
  });

  const handleAddMember = () => {
    if (!newMember.name || !newMember.role) return;
    
    const member: Member = {
      id: generateId(),
      name: newMember.name,
      role: newMember.role,
      skills: newMember.skills || 'Generalist',
      personality: newMember.personality || 'Professional',
      avatarSeed: Math.floor(Math.random() * 1000),
    };

    setMembers([...members, member]);
    setNewMember({ name: '', role: '', skills: '', personality: '' });
  };

  const removeMember = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          Assemble Your Squad
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input
            type="text"
            placeholder="Name (e.g. Alice)"
            className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-stone-400 transition-all"
            value={newMember.name}
            onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
          />
          <input
            type="text"
            placeholder="Role (e.g. Frontend Dev)"
            className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-stone-400 transition-all"
            value={newMember.role}
            onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
          />
          <input
            type="text"
            placeholder="Skills (e.g. React, UI/UX)"
            className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-stone-400 transition-all"
            value={newMember.skills}
            onChange={(e) => setNewMember({ ...newMember, skills: e.target.value })}
          />
          <input
            type="text"
            placeholder="Personality (e.g. Detail-oriented, Cheerful)"
            className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-stone-400 transition-all"
            value={newMember.personality}
            onChange={(e) => setNewMember({ ...newMember, personality: e.target.value })}
          />
        </div>
        <button
          onClick={handleAddMember}
          disabled={!newMember.name || !newMember.role}
          className="bg-stone-900 text-white hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all w-full md:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <div key={member.id} className="group relative bg-white p-5 rounded-2xl shadow-sm border border-stone-100 hover:shadow-md transition-all">
            <button 
              onClick={() => removeMember(member.id)}
              className="absolute top-3 right-3 text-stone-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-stone-100">
                <img 
                  src={`https://picsum.photos/seed/${member.avatarSeed}/200`} 
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900">{member.name}</h3>
                <p className="text-sm text-stone-500">{member.role}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                 {member.skills.split(',').slice(0, 3).map((skill, i) => (
                   <span key={i} className="text-xs px-2 py-1 bg-stone-100 text-stone-600 rounded-md">{skill.trim()}</span>
                 ))}
              </div>
              <p className="text-xs text-stone-400 italic">"{member.personality}"</p>
            </div>
          </div>
        ))}
        
        {members.length === 0 && (
          <div className="col-span-full py-12 text-center text-stone-400 border-2 border-dashed border-stone-200 rounded-2xl">
            <User className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No members yet. Add at least one to start.</p>
          </div>
        )}
      </div>

      {members.length > 0 && (
        <div className="flex justify-end pt-4">
           <button
            onClick={onNext}
            className="bg-stone-900 text-white px-8 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            Next: Define Project &rarr;
          </button>
        </div>
      )}
    </div>
  );
};
import React, { useState } from 'react';
import { Save, Globe, MapPin } from 'lucide-react';
import { employerService } from '../../services/employerService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EmployerProfile } from '../../types';

export const CompanyProfilePage: React.FC = () => {
  const { success } = useToast();
  const [profile, setProfile] = useState<EmployerProfile>(() => employerService.getProfile());

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = employerService.updateProfile(profile);
    setProfile(updated);
    success('Company profile updated.', 'Saved');
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={profile.logo}
            alt={profile.companyName}
            className="w-12 h-12 rounded-lg object-cover border border-neutral-200"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-semibold text-neutral-900">
                {profile.companyName}
              </h2>
              {profile.verified && (
                <Badge variant="success" size="xs" hasDot>
                  Verified
                </Badge>
              )}
            </div>
            <p className="text-xs text-neutral-500">
              {profile.industry} • {profile.location}
            </p>
          </div>
        </div>

        <Button variant="primary" size="sm" onClick={handleSave} leftIcon={<Save className="w-3.5 h-3.5" />} className="flex-shrink-0">
          Save Profile
        </Button>
      </div>

      {/* Profile Form */}
      <Card>
        <CardHeader className="border-b border-neutral-100 pb-3">
          <CardTitle>Company Information</CardTitle>
          <p className="text-xs text-neutral-500">
            Visible to candidates exploring your job postings.
          </p>
        </CardHeader>
        <CardContent className="pt-2">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Company Name"
                value={profile.companyName}
                onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                required
              />

              <Input
                label="Website URL"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                leftIcon={<Globe className="w-3.5 h-3.5" />}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Industry"
                value={profile.industry}
                onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                required
              />

              <Input
                label="Location"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                leftIcon={<MapPin className="w-3.5 h-3.5" />}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Company Size"
                options={[
                  { value: '1 - 50 Employees', label: '1 - 50 Employees' },
                  { value: '50 - 250 Employees', label: '50 - 250 Employees' },
                  { value: '250 - 500 Employees', label: '250 - 500 Employees' },
                  { value: '1000+ Employees', label: '1000+ Employees' },
                ]}
                value={profile.size}
                onChange={(e) => setProfile({ ...profile, size: e.target.value })}
              />

              <Input
                label="Founded Year"
                value={profile.foundedYear}
                onChange={(e) => setProfile({ ...profile, foundedYear: e.target.value })}
              />
            </div>

            <Textarea
              label="Company Overview"
              rows={3}
              value={profile.description}
              onChange={(e) => setProfile({ ...profile, description: e.target.value })}
            />

            <div className="flex justify-end pt-1">
              <Button type="submit" variant="primary" size="sm" leftIcon={<Save className="w-3.5 h-3.5" />}>
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

import {
  Sparkles, Zap, Shield, Heart, Star, Rocket, Clock, Users, Globe,
  Phone, Mail, MapPin, Wrench, Utensils, Scissors, Camera, Calendar,
  TrendingUp, Award, Leaf, Dumbbell, Home, Car, Briefcase, Palette,
  Code, MessageCircle, CheckCircle, Coffee, Truck,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  zap: Zap,
  shield: Shield,
  heart: Heart,
  star: Star,
  rocket: Rocket,
  clock: Clock,
  users: Users,
  globe: Globe,
  phone: Phone,
  mail: Mail,
  "map-pin": MapPin,
  wrench: Wrench,
  utensils: Utensils,
  scissors: Scissors,
  camera: Camera,
  calendar: Calendar,
  "trending-up": TrendingUp,
  award: Award,
  leaf: Leaf,
  dumbbell: Dumbbell,
  home: Home,
  car: Car,
  briefcase: Briefcase,
  palette: Palette,
  code: Code,
  "message-circle": MessageCircle,
  "check-circle": CheckCircle,
  coffee: Coffee,
  truck: Truck,
};

export function getIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Sparkles;
}

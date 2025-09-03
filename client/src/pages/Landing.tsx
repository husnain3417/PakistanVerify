import { Shield, CheckCircle, TriangleAlert, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <Shield className="h-12 w-12" />
              <h1 className="text-4xl md:text-6xl font-bold">PakiFactCheck</h1>
            </div>
            <p className="text-xl md:text-2xl opacity-90 mb-8 max-w-3xl mx-auto">
              Pakistan's premier news verification platform. Distinguishing authentic journalism from misinformation through comprehensive fact-checking.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={handleLogin}
                className="bg-verified hover:bg-verified/90 text-verified-foreground"
                data-testid="button-login"
              >
                <CheckCircle className="mr-2 h-5 w-5" />
                Get Started
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Trust PakiFactCheck?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Our rigorous verification process ensures you get accurate, reliable news from Pakistani sources.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-verified/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-verified" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Verified Content</h3>
              <p className="text-muted-foreground">
                Every article undergoes thorough fact-checking by our expert team of journalists and researchers.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-flagged/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <TriangleAlert className="h-8 w-8 text-flagged" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Misinformation Detection</h3>
              <p className="text-muted-foreground">
                We identify and flag false or misleading content to help you avoid misinformation.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Community Driven</h3>
              <p className="text-muted-foreground">
                Join thousands of users helping to maintain the integrity of Pakistani news media.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-muted/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Impact</h2>
            <p className="text-muted-foreground">Real numbers from our verification platform</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-verified mb-2" data-testid="stat-verified-articles">1,200+</div>
              <div className="text-muted-foreground">Verified Articles</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-flagged mb-2" data-testid="stat-flagged-content">89</div>
              <div className="text-muted-foreground">Flagged Content</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-accuracy-rate">98.2%</div>
              <div className="text-muted-foreground">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-foreground mb-2" data-testid="stat-active-users">1,800+</div>
              <div className="text-muted-foreground">Active Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Fight Misinformation?</h2>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Join our community of fact-checkers and help maintain the integrity of Pakistani news media.
        </p>
        <Button 
          size="lg" 
          onClick={handleLogin}
          className="bg-primary hover:bg-primary/90"
          data-testid="button-join-now"
        >
          <Shield className="mr-2 h-5 w-5" />
          Join PakiFactCheck
        </Button>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Shield className="h-6 w-6 text-primary" />
                <h3 className="text-lg font-bold">PakiFactCheck</h3>
              </div>
              <p className="text-muted-foreground text-sm">
                Dedicated to fighting misinformation and promoting accurate journalism in Pakistan.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">How it Works</a></li>
                <li><a href="#" className="hover:text-foreground">Verification Process</a></li>
                <li><a href="#" className="hover:text-foreground">Submit News</a></li>
                <li><a href="#" className="hover:text-foreground">API Access</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Media Literacy</a></li>
                <li><a href="#" className="hover:text-foreground">Fact-Checking Guide</a></li>
                <li><a href="#" className="hover:text-foreground">Research Methods</a></li>
                <li><a href="#" className="hover:text-foreground">Educational Materials</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Contact Us</a></li>
                <li><a href="#" className="hover:text-foreground">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 PakiFactCheck. All rights reserved. Building trust in Pakistani media.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

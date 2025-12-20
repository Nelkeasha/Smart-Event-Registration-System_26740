import React from 'react';
import { Check, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Link } from 'react-router-dom';

const Pricing = () => {
    const plans = [
        {
            name: 'Free',
            price: '0',
            description: 'Perfect for trying out EventEase',
            features: [
                'Create up to 3 events per month',
                'Basic event management',
                'Standard ticket types',
                'Email support',
                'Mobile app access',
                'Basic analytics'
            ],
            popular: false
        },
        {
            name: 'Professional',
            price: '29,000',
            description: 'For growing event businesses',
            features: [
                'Unlimited events',
                'Advanced event management',
                'Multiple ticket types',
                'Priority email support',
                'Advanced analytics',
                'QR code check-in',
                'Custom branding',
                'Waitlist management'
            ],
            popular: true
        },
        {
            name: 'Enterprise',
            price: 'Custom',
            description: 'For large organizations',
            features: [
                'Everything in Professional',
                'Dedicated account manager',
                '24/7 phone support',
                'Custom integrations',
                'Multi-organizer accounts',
                'White-label options',
                'API access',
                'Custom contract terms'
            ],
            popular: false,
            custom: true
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            <div className="container mx-auto px-4 py-12 max-w-6xl">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Pricing Plans</h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Choose the plan that works best for your events. All plans include our core features.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mb-12">
                    {plans.map((plan, index) => (
                        <Card 
                            key={index} 
                            className={`relative ${plan.popular ? 'border-primary border-2 shadow-lg scale-105' : ''}`}
                        >
                            {plan.popular && (
                                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
                                    <Star className="h-3 w-3 mr-1" />
                                    Most Popular
                                </Badge>
                            )}
                            <CardHeader>
                                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                <div className="mt-4">
                                    {plan.custom ? (
                                        <div className="text-3xl font-bold">Custom Pricing</div>
                                    ) : (
                                        <>
                                            <span className="text-3xl font-bold">RWF {plan.price}</span>
                                            <span className="text-muted-foreground">/month</span>
                                        </>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <ul className="space-y-3">
                                    {plan.features.map((feature, featureIndex) => (
                                        <li key={featureIndex} className="flex items-start gap-2">
                                            <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Button 
                                    className="w-full mt-6" 
                                    variant={plan.popular ? 'default' : 'outline'}
                                    asChild
                                >
                                    <Link to={plan.custom ? '/contact' : '/signup'}>
                                        {plan.custom ? 'Contact Sales' : 'Get Started'}
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Additional Info */}
                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-8">
                        <h2 className="text-2xl font-bold mb-4 text-center">Frequently Asked Questions</h2>
                        <div className="grid md:grid-cols-2 gap-6 mt-6">
                            <div>
                                <h3 className="font-semibold mb-2">Can I change plans later?</h3>
                                <p className="text-sm text-muted-foreground">
                                    Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">Are there transaction fees?</h3>
                                <p className="text-sm text-muted-foreground">
                                    We charge a small service fee on ticket sales. This fee is clearly displayed during checkout.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">Do you offer refunds?</h3>
                                <p className="text-sm text-muted-foreground">
                                    Subscription fees are refundable within 30 days if you're not satisfied. Contact support for details.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold mb-2">Need a custom plan?</h3>
                                <p className="text-sm text-muted-foreground">
                                    Contact us for enterprise solutions, custom integrations, and special pricing for high-volume users.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Pricing;

